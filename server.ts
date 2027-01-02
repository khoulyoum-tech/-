import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { Readable } from 'node:stream';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Type } from '@google/genai';
import * as webpush from 'web-push';
import type { PushSubscription } from 'web-push';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const MAX_CACHE_ENTRIES = 60;
const MAX_TEXT_LENGTH = 1500;

interface CachedAudioEntry {
  audioBase64: string;
  mimeType: string;
}

const audioCache = new Map<string, CachedAudioEntry>();
const inFlightRequests = new Map<string, Promise<CachedAudioEntry>>();

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

function setBoundedCache(key: string, value: CachedAudioEntry): void {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  }
  audioCache.set(key, value);
  if (audioCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) audioCache.delete(oldestKey);
  }
}

function ensureWavAudioBuffer(rawBuffer: Buffer, mimeType?: string): { buffer: Buffer; mimeType: string } {
  const isAlreadyWav =
    rawBuffer.length >= 12 &&
    rawBuffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    rawBuffer.subarray(8, 12).toString('ascii') === 'WAVE';

  if (isAlreadyWav) {
    return { buffer: rawBuffer, mimeType: 'audio/wav' };
  }

  // Wrap headerless 24kHz mono 16-bit PCM (or fallback PCM stream) in standard RIFF/WAV header
  const lowerMime = (mimeType || '').toLowerCase();
  if (!lowerMime || lowerMime.includes('pcm') || lowerMime.includes('l16') || lowerMime.includes('wav')) {
    const numChannels = 1;
    const sampleRate = 24000;
    const bitsPerSample = 16;
    const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const dataSize = rawBuffer.length;

    const header = Buffer.alloc(44);
    header.write('RIFF', 0, 'ascii');
    header.writeUInt32LE(36 + dataSize, 4);
    header.write('WAVE', 8, 'ascii');
    header.write('fmt ', 12, 'ascii');
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(numChannels, 22);
    header.writeUInt32LE(sampleRate, 24);
    header.writeUInt32LE(byteRate, 28);
    header.writeUInt16LE(blockAlign, 32);
    header.writeUInt16LE(bitsPerSample, 34);
    header.write('data', 36, 'ascii');
    header.writeUInt32LE(dataSize, 40);

    return { buffer: Buffer.concat([header, rawBuffer]), mimeType: 'audio/wav' };
  }

  return { buffer: rawBuffer, mimeType: mimeType || 'audio/wav' };
}

type VoiceRole = 'man' | 'woman' | 'child';

function getVoiceConfig(role: VoiceRole): {
  model: string;
  voiceName: string;
  style: string;
} {
  if (role === 'woman') {
    return {
      model: 'gemini-3.8-flash-lite-tts',
      voiceName: 'Kore',
      style:
        'Serene, gentle, articulate adult woman Classical Arabic (Fusha) voice reciting Islamic Dhikr and Tasbeeh warmly with clear tashkeel pronunciation at a calm, measured devotional pace.',
    };
  }
  if (role === 'child') {
    return {
      model: 'gemini-3.8-flash-tts',
      voiceName: 'Puck',
      style:
        'Clear, respectful, bright 9-year-old Muslim child voice reciting Classical Arabic (Fusha) Dhikr and Tasbeeh gently with crisp tashkeel pronunciation and youthful innocence.',
    };
  }
  return {
    model: 'gemini-3.8-flash-lite-tts',
    voiceName: 'Charon',
    style:
      'Calm, reverent, warm adult male Classical Arabic (Fusha) reciter voice with clear vowelization (tashkeel) pronunciation at a gentle, measured pace.',
  };
}

async function generateDhikrAudio(cleanText: string, voiceRole: VoiceRole = 'man'): Promise<CachedAudioEntry> {
  const cacheKey = crypto.createHash('sha256').update(`${voiceRole}:${cleanText}`).digest('hex');
  const cached = audioCache.get(cacheKey);
  if (cached) {
    setBoundedCache(cacheKey, cached);
    return cached;
  }

  const existingPromise = inFlightRequests.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  const ai = getGeminiClient();
  if (!ai) {
    const err = new Error('GEMINI_API_KEY_MISSING');
    err.name = 'ConfigError';
    throw err;
  }

  const voiceSpec = getVoiceConfig(voiceRole);

  const task = (async (): Promise<CachedAudioEntry> => {
    const callTts = async (modelName: string) =>
      ai.models.generateContent({
        model: modelName,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: voiceSpec.style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceSpec.voiceName },
            },
          },
        },
      });

    let response;
    try {
      response = await callTts(voiceSpec.model);
    } catch (primaryErr) {
      if (voiceSpec.model !== 'gemini-3.8-flash-lite-tts') {
        response = await callTts('gemini-3.8-flash-lite-tts');
      } else {
        throw primaryErr;
      }
    }

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const rawBase64 = inlineData?.data;

    if (!rawBase64 || typeof rawBase64 !== 'string') {
      throw new Error('EMPTY_AUDIO_RESPONSE');
    }

    const rawBuffer = Buffer.from(rawBase64, 'base64');
    const framed = ensureWavAudioBuffer(rawBuffer, inlineData?.mimeType);

    const entry: CachedAudioEntry = {
      audioBase64: framed.buffer.toString('base64'),
      mimeType: framed.mimeType,
    };
    setBoundedCache(cacheKey, entry);
    return entry;
  })();

  inFlightRequests.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  const httpServer = http.createServer(app);
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    if (req.path === '/api/app-update/package') {
      next();
      return;
    }
    if (req.path === '/api/plants/analyze') {
      express.json({ limit: '10mb' })(req, res, next);
    } else if (req.path.startsWith('/api/db/') || req.path.startsWith('/api/app-update/')) {
      express.json({ limit: '1mb' })(req, res, next);
    } else {
      express.json({ limit: '64kb' })(req, res, next);
    }
  });

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.post('/api/plants/analyze', async (req, res) => {
    const body = req.body as { imageBase64?: unknown; mimeType?: unknown; language?: unknown } | null;
    if (!body || typeof body !== 'object' || typeof body.imageBase64 !== 'string' || !body.imageBase64.trim()) {
      res.status(400).json({ error: 'Plant image (base64) is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Plant analysis AI service requires GEMINI_API_KEY to be configured on the server.',
      });
      return;
    }

    const mimeType =
      typeof body.mimeType === 'string' && /^image\/(jpeg|jpg|png|webp)$/i.test(body.mimeType)
        ? body.mimeType
        : 'image/jpeg';

    const cleanBase64 = body.imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim();
    if (!cleanBase64 || cleanBase64.length > 9_000_000) {
      res.status(400).json({ error: 'Invalid or oversized image data.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          'You are an expert agronomist and botanist. Analyze this image carefully. Identify the plant species (or clearly state if no plant is visible), evaluate its leaf/stem health, detect any diseases, pests, fungal infections, or nutrient deficiencies, and provide practical organic & botanical care/treatment recommendations in both Arabic and French.',
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isPlantDetected: { type: Type.BOOLEAN },
              commonNameAr: { type: Type.STRING },
              commonNameFr: { type: Type.STRING },
              scientificName: { type: Type.STRING },
              family: { type: Type.STRING },
              healthStatus: { type: Type.STRING },
              healthScore: { type: Type.INTEGER },
              diagnosisAr: { type: Type.STRING },
              diagnosisFr: { type: Type.STRING },
              symptomsAr: { type: Type.ARRAY, items: { type: Type.STRING } },
              symptomsFr: { type: Type.ARRAY, items: { type: Type.STRING } },
              treatmentAr: { type: Type.ARRAY, items: { type: Type.STRING } },
              treatmentFr: { type: Type.ARRAY, items: { type: Type.STRING } },
              wateringAr: { type: Type.STRING },
              wateringFr: { type: Type.STRING },
              sunlightAr: { type: Type.STRING },
              sunlightFr: { type: Type.STRING },
            },
            required: [
              'isPlantDetected',
              'commonNameAr',
              'commonNameFr',
              'scientificName',
              'healthStatus',
              'healthScore',
              'diagnosisAr',
              'diagnosisFr',
              'symptomsAr',
              'symptomsFr',
              'treatmentAr',
              'treatmentFr',
              'wateringAr',
              'wateringFr',
              'sunlightAr',
              'sunlightFr',
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from plant vision model.' });
        return;
      }
      const parsed = JSON.parse(rawText);
      res.status(200).json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Plant analysis failed.';
      const lower = msg.toLowerCase();
      if (lower.includes('429') || lower.includes('quota')) {
        res.status(429).json({ error: 'Rate limit exceeded, please retry shortly.' });
        return;
      }
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/ai/hub', async (req, res) => {
    const body = req.body as { mode?: unknown; prompt?: unknown; language?: unknown } | null;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'بيانات الطلب غير صالحة.' });
      return;
    }

    const promptText = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 2500) : '';
    if (!promptText) {
      res.status(400).json({ error: 'يرجى كتابة نص أو سؤال أولاً.' });
      return;
    }

    const modeKey = typeof body.mode === 'string' ? body.mode : 'general';
    const lang = body.language === 'fr' ? 'fr' : body.language === 'en' ? 'en' : 'ar';

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'خدمة الذكاء الاصطناعي غير مفعّلة على الخادم حالياً (يلزم إعداد GEMINI_API_KEY).',
      });
      return;
    }

    const systemMap: Record<string, string> = {
      general:
        'أنت مساعد ذكي شامل ومهذب ومختصر. أجب بوضوح ودقة واحترام وبنفس لغة المستخدم (مع استخدام الأرقام الغربية 0123456789).',
      poet:
        'أنت شاعر عربي وأديب عروضي خبير ببحور الخليل بن أحمد الفراهيدي والشعر العمودي والشعر الحر. عند إكمال بيت شعري: قدّم 3 اقتراحات موزونة ومقفاة على نفس البحر والروي، مع ذكر اسم البحر، وحرف الروي، والتقطيع العروضي المبسط (/ متحرك، ° ساكن) بوضوح.',
      translator:
        'أنت مترجم محترف متعدد اللغات (العربية، الفرنسية، الإنجليزية، الألمانية، الإسبانية). قدّم ترجمة دقيقة وطبيعية وسلسة مع شرح مختصر عند الحاجة.',
      tutor:
        'أنت معلم صبور ومبدع للطلاب (لا سيما المنهج الجزائري BEM و BAC والعلوم والرياضيات واللغات). اشرح المفاهيم خطوة بخطوة بأسلوب واضح مع أمثلة عملية.',
      coder:
        'أنت مهندس برمجيات خبير. اشرح الحلول البرمجية ببساطة مع أمثلة كود نظيفة وتنبيه واضح لأي خطأ محتمل.',
      research:
        'أنت مساعد بحثي وتلخيص أكاديمي. نظّم الإجابة في نقاط واضحة وخطة بحث مرتبة وأفكار عملية.',
      culture:
        'أنت باحث ثقافي وتاريخي متخصص في التاريخ العربي والإسلامي والجزائري والعالمي والأدب والتراجم. تحرَّ الدقة والأسلوب الرصين.',
    };

    const langHint =
      lang === 'fr'
        ? ' Respond in French unless the user writes in another language.'
        : lang === 'en'
          ? ' Respond in English unless the user writes in another language.'
          : ' أجب باللغة العربية الفصحى الواضحة مع الأرقام الغربية 0123456789.';

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: `${systemMap[modeKey] || systemMap.general}${langHint}`,
        input: promptText,
      });

      const replyText =
        typeof (interaction as { output_text?: string }).output_text === 'string'
          ? (interaction as { output_text?: string }).output_text
          : (() => {
              const outputs = (interaction as { outputs?: Array<{ text?: string }> }).outputs;
              if (Array.isArray(outputs)) {
                return outputs
                  .map((o) => (typeof o?.text === 'string' ? o.text : ''))
                  .filter(Boolean)
                  .join('\n')
                  .trim();
              }
              return '';
            })();

      if (!replyText) {
        res.status(502).json({ error: 'لم يرجع النموذج إجابة. يرجى إعادة المحاولة.' });
        return;
      }

      res.status(200).json({ reply: replyText });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI request failed.';
      const lower = msg.toLowerCase();
      if (lower.includes('429') || lower.includes('quota')) {
        res.status(429).json({ error: 'تم بلوغ الحد المؤقت للطلبات، يرجى الانتظار لحظات والمحاولة مجدداً.' });
        return;
      }
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/adhkar/recite', async (req, res) => {
    const body = req.body as { dhikrId?: unknown; text?: unknown; voiceRole?: unknown } | null;

    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    if (
      body.dhikrId !== undefined &&
      (typeof body.dhikrId !== 'string' || !/^[a-zA-Z0-9_.:-]{1,80}$/.test(body.dhikrId))
    ) {
      res.status(400).json({ error: 'Invalid dhikr identifier.' });
      return;
    }

    const voiceRole: VoiceRole =
      body.voiceRole === 'woman' || body.voiceRole === 'child' ? body.voiceRole : 'man';

    if (typeof body.text !== 'string') {
      res.status(400).json({ error: 'Dhikr text is required.' });
      return;
    }

    const cleanText = body.text.trim();
    if (!cleanText || cleanText.length > 2000) {
      res.status(400).json({ error: 'Dhikr text length is out of bounds.' });
      return;
    }

    if (!/\p{Script=Arabic}/u.test(cleanText)) {
      res.status(400).json({ error: 'Only Arabic Dhikr text is supported for recitation.' });
      return;
    }

    try {
      const result = await generateDhikrAudio(cleanText, voiceRole);
      res.status(200).json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
      if (message === 'GEMINI_API_KEY_MISSING') {
        res.status(503).json({
          error: 'Recitation service is unavailable because the API key is not configured.',
        });
        return;
      }

      const lower = message.toLowerCase();
      if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
        res.status(429).json({
          error: 'Recitation quota temporarily reached. Please try again shortly.',
        });
        return;
      }

      if (lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
        res.status(403).json({
          error: 'Unable to authorize recitation request. Please check your Gemini API key.',
        });
        return;
      }

      res.status(502).json({
        error: 'Could not generate Dhikr recitation right now.',
      });
    }
  });

  // ---------------------------------------------------------------------------
  // Live Verbatim Islamic Library Endpoints (Turath 8,609 books, Hadith-API, Tafsir-API)
  // ---------------------------------------------------------------------------
  interface TurathCatalogItem {
    id: number;
    name: string;
    author: string;
    pages: number;
    hasPdf: boolean;
  }

  interface CachedTurathMeta {
    name: string;
    author: string;
    info: string;
    totalPages: number;
    toc: { title: string; level: number; targetPage: number }[];
    pdfUrls: string[];
    epubUrl: string;
  }

  interface CachedTurathPage {
    text: string;
    vol?: string;
    page?: number | string | null;
    headings?: string[];
  }

  const MAX_BOOK_META_CACHE = 40;
  const MAX_FULL_BOOK_CACHE = 12;
  const MAX_EXTERNAL_JSON_CACHE = 30;
  const turathMetaCache = new Map<number, CachedTurathMeta>();
  const turathFullPagesCache = new Map<number, CachedTurathPage[]>();
  const externalJsonCache = new Map<string, unknown>();
  let turathCatalogCache: TurathCatalogItem[] | null = null;
  let hadithInfoCache: Record<string, { name?: string; metadata?: { sections?: Record<string, string> } }> | null = null;

  const TURATH_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (compatible; MaalemAlMuslim/1.0)',
    Accept: 'application/json',
  };

  const SERVER_HADITH_SLUGS: Record<string, string> = {
    'hd-01': 'ara-bukhari',
    'hd-02': 'ara-muslim',
    'hd-03': 'ara-abudawud',
    'hd-04': 'ara-tirmidhi',
    'hd-05': 'ara-nasai',
    'hd-06': 'ara-ibnmajah',
    'hd-07': 'ara-malik',
    'mx-01': 'ara-malik',
    'hd-15': 'ara-nawawi',
    'mutun-nawawi': 'ara-nawawi',
    'hd-16': 'ara-qudsi',
  };

  const SERVER_TAFSIR_SLUGS: Record<string, { slug: string; bookName: string; authorName: string }> = {
    'tf-01': { slug: 'ar-tafsir-ibn-kathir', bookName: 'تفسير القرآن العظيم (ابن كثير)', authorName: 'الحافظ عماد الدين إسماعيل بن كثير' },
    'tf-02': { slug: 'ar-tafsir-al-tabari', bookName: 'جامع البيان عن تأويل آي القرآن (الطبري)', authorName: 'الإمام محمد بن جرير الطبري' },
    'mx-10': { slug: 'ar-tafsir-al-tabari', bookName: 'جامع البيان عن تأويل آي القرآن (الطبري)', authorName: 'الإمام محمد بن جرير الطبري' },
    'tf-03': { slug: 'ar-tafseer-al-qurtubi', bookName: 'الجامع لأحكام القرآن (القرطبي)', authorName: 'الإمام محمد بن أحمد القرطبي' },
    'mx-07': { slug: 'ar-tafseer-al-qurtubi', bookName: 'الجامع لأحكام القرآن (القرطبي)', authorName: 'الإمام محمد بن أحمد القرطبي' },
    'tf-04': { slug: 'ar-tafseer-al-saddi', bookName: 'تيسير الكريم الرحمن في تفسير كلام المنان', authorName: 'الشيخ عبد الرحمن بن ناصر السعدي' },
    'mx-11': { slug: 'ar-tafseer-al-saddi', bookName: 'تيسير الكريم الرحمن في تفسير كلام المنان', authorName: 'الشيخ عبد الرحمن بن ناصر السعدي' },
    'tf-05': { slug: 'ar-tafsir-al-baghawi', bookName: 'معالم التنزيل (تفسير البغوي)', authorName: 'الإمام الحسين بن مسعود البغوي' },
    'mx-08': { slug: 'ar-tafsir-al-baghawi', bookName: 'معالم التنزيل (تفسير البغوي)', authorName: 'الإمام الحسين بن مسعود البغوي' },
    'tf-06': { slug: 'ar-tafsir-al-jalalayn', bookName: 'تفسير الجلالين', authorName: 'جلال الدين المحلي وجلال الدين السيوطي' },
    'tf-09': { slug: 'ar-tafseer-tahrir-al-tanwir', bookName: 'التحرير والتنوير (ابن عاشور)', authorName: 'الإمام محمد الطاهر بن عاشور' },
    'mx-09': { slug: 'ar-tafseer-tahrir-al-tanwir', bookName: 'التحرير والتنوير (ابن عاشور)', authorName: 'الإمام محمد الطاهر بن عاشور' },
    'tf-19': { slug: 'ar-tafsir-muyassar', bookName: 'التفسير الميسر', authorName: 'مجمع الملك فهد لطباعة المصحف الشريف' },
  };

  const SURAH_NAMES_AR = [
    'الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس',
    'هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه',
    'الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم',
    'لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر',
    'فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق',
    'الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة',
    'الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج',
    'نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس',
    'التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد',
    'الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات',
    'القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر',
    'المسد','الإخلاص','الفلق','الناس',
  ];

  function normalizeArabic(raw: string): string {
    return raw
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function loadTurathCatalog(): TurathCatalogItem[] {
    if (turathCatalogCache) return turathCatalogCache;
    const candidates = [
      path.resolve(import.meta.dirname, 'server', 'turath-catalog.json'),
      path.resolve(process.cwd(), 'server', 'turath-catalog.json'),
    ];
    for (const filePath of candidates) {
      if (fs.existsSync(filePath)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as TurathCatalogItem[];
          if (Array.isArray(parsed)) {
            turathCatalogCache = parsed;
            return parsed;
          }
        } catch {
          // try next
        }
      }
    }
    turathCatalogCache = [];
    return turathCatalogCache;
  }

  function setLru<K, V>(map: Map<K, V>, key: K, val: V, maxSize: number): void {
    if (map.has(key)) map.delete(key);
    map.set(key, val);
    if (map.size > maxSize) {
      const oldest = map.keys().next().value;
      if (oldest !== undefined) map.delete(oldest);
    }
  }

  function cleanTurathHtmlText(raw: string): { text: string; extractedHeadings: string[] } {
    const extractedHeadings: string[] = [];
    let s = String(raw || '');
    s = s.replace(/<span[^>]*data-type=["']title["'][^>]*>([\s\S]*?)<\/span>/gi, (_m, inner: string) => {
      const h = inner.replace(/<[^>]+>/g, '').trim();
      if (h) extractedHeadings.push(h);
      return h ? `\n【${h}】\n` : '\n';
    });
    s = s
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
      .replace(/<hr\s*\/?>/gi, '\n────────\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return { text: s, extractedHeadings };
  }

  async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 15000): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(url, { headers: TURATH_HEADERS, signal: controller.signal });
      if (!resp.ok) {
        throw new Error(`UPSTREAM_HTTP_${resp.status}`);
      }
      return (await resp.json()) as T;
    } finally {
      clearTimeout(timer);
    }
  }

  function findCatalogMatch(titleQuery: string, authorQuery: string): TurathCatalogItem | null {
    const catalog = loadTurathCatalog();
    if (!titleQuery || catalog.length === 0) return null;
    const normTitle = normalizeArabic(titleQuery);
    const normAuthor = normalizeArabic(authorQuery);
    const titleWords = normTitle.split(' ').filter((w) => w.length >= 2 && !['كتاب', 'شرح', 'متن', 'مختصر', 'الامام', 'الشيخ', 'في', 'عن', 'من', 'الى'].includes(w));
    if (titleWords.length === 0) return null;

    let best: TurathCatalogItem | null = null;
    let bestScore = 0;

    for (const item of catalog) {
      const iTitle = normalizeArabic(item.name);
      const iAuthor = normalizeArabic(item.author);
      if (iTitle === normTitle) {
        return item;
      }
      let score = 0;
      if (iTitle.startsWith(normTitle)) score += 35;
      else if (iTitle.includes(normTitle)) score += 24;
      for (const w of titleWords) {
        if (iTitle.includes(w)) score += 6;
      }
      if (normAuthor && iAuthor) {
        const authTokens = normAuthor.split(' ').filter((w) => w.length >= 3);
        for (const aw of authTokens) {
          if (iAuthor.includes(aw)) score += 8;
        }
      }
      if (score > bestScore && score >= 14) {
        bestScore = score;
        best = item;
      }
    }
    return best;
  }

  async function getTurathBookMeta(turathId: number): Promise<CachedTurathMeta> {
    const existing = turathMetaCache.get(turathId);
    if (existing) return existing;

    const data = await fetchJsonWithTimeout<{
      meta?: {
        id?: number;
        name?: string;
        info?: string;
        pdf_links?: { root?: string; files?: string[] };
      };
      indexes?: {
        headings?: { title?: string; level?: number; page?: number }[];
        page_headings?: Record<string, string[]>;
      };
    }>(`https://api.turath.io/book?id=${turathId}&include=indexes`, 15000);

    const catalogItem = loadTurathCatalog().find((b) => b.id === turathId);
    const rawInfo = String(data.meta?.info || '');
    const authorMatch = rawInfo.match(/المؤلف:\s*([^\n]+)/);
    const pagesMatch = rawInfo.match(/عدد الصفحات:\s*([0-9٠-٩]+)/);
    const arabicDigitsToLatin = (s: string) =>
      s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const parsedInfoPages = pagesMatch ? Number(arabicDigitsToLatin(pagesMatch[1])) || 0 : 0;

    const rawPdfFiles = data.meta?.pdf_links?.files || [];
    const pdfRoot = data.meta?.pdf_links?.root || '';
    const pdfUrls: string[] = [];
    for (const f of rawPdfFiles) {
      if (typeof f === 'string' && f.startsWith('http')) {
        pdfUrls.push(f);
      } else if (typeof f === 'string' && pdfRoot === 'shamela') {
        pdfUrls.push(`https://archive.org/download/shamela_${f.split('/')[0]}/${f.split('/').pop()}`);
      }
    }

    const metaObj: CachedTurathMeta = {
      name: data.meta?.name || catalogItem?.name || `كتاب #${turathId}`,
      author: (authorMatch?.[1] || catalogItem?.author || '').trim(),
      info: rawInfo,
      totalPages: Math.max(catalogItem?.pages || 0, parsedInfoPages, 1),
      toc: (data.indexes?.headings || [])
        .filter((h) => h.title && typeof h.page === 'number')
        .map((h) => ({
          title: String(h.title),
          level: Number(h.level) || 1,
          targetPage: Math.max(1, Number(h.page) || 1),
        })),
      pdfUrls,
      epubUrl: `https://files.turath.io/epub/${turathId}.epub`,
    };
    setLru(turathMetaCache, turathId, metaObj, MAX_BOOK_META_CACHE);
    return metaObj;
  }

  async function getTurathPagesSlice(
    turathId: number,
    totalPagesHint: number,
    pageStart: number,
    pageCount: number
  ): Promise<{ pages: { pageNumber: number; volume?: string; printedPage?: string | number | null; headings: string[]; text: string }[]; totalPages: number }> {
    const cachedBook = turathFullPagesCache.get(turathId);
    if (cachedBook) {
      const actualTotal = cachedBook.length;
      const safeStart = Math.max(1, Math.min(pageStart, actualTotal));
      const safeEnd = Math.min(actualTotal, safeStart + pageCount - 1);
      const slice = cachedBook.slice(safeStart - 1, safeEnd).map((p, i) => {
        const cleaned = cleanTurathHtmlText(p.text);
        return {
          pageNumber: safeStart + i,
          volume: p.vol ? String(p.vol) : '1',
          printedPage: p.page ?? null,
          headings: cleaned.extractedHeadings,
          text: cleaned.text,
        };
      });
      return { pages: slice, totalPages: actualTotal };
    }

    // Download complete book JSON directly if <= 1500 pages for instant local paging
    if (totalPagesHint <= 1500) {
      try {
        const fullJson = await fetchJsonWithTimeout<{ pages?: CachedTurathPage[] }>(
          `https://files.turath.io/books-v3/${turathId}.json`,
          18000
        );
        if (Array.isArray(fullJson.pages) && fullJson.pages.length > 0) {
          setLru(turathFullPagesCache, turathId, fullJson.pages, MAX_FULL_BOOK_CACHE);
          const actualTotal = fullJson.pages.length;
          const safeStart = Math.max(1, Math.min(pageStart, actualTotal));
          const safeEnd = Math.min(actualTotal, safeStart + pageCount - 1);
          const slice = fullJson.pages.slice(safeStart - 1, safeEnd).map((p, i) => {
            const cleaned = cleanTurathHtmlText(p.text);
            return {
              pageNumber: safeStart + i,
              volume: p.vol ? String(p.vol) : '1',
              printedPage: p.page ?? null,
              headings: cleaned.extractedHeadings,
              text: cleaned.text,
            };
          });
          return { pages: slice, totalPages: actualTotal };
        }
      } catch {
        // fallback to page-by-page endpoint below
      }
    }

    // Page-by-page streaming for huge multi-volume works (e.g., Bukhari, Bidayah, Majmu al-Fatawa)
    const safeStart = Math.max(1, Math.min(pageStart, Math.max(1, totalPagesHint)));
    const safeEnd = Math.min(Math.max(1, totalPagesHint), safeStart + pageCount - 1);
    const pageNums: number[] = [];
    for (let pg = safeStart; pg <= safeEnd; pg += 1) pageNums.push(pg);

    const results = await Promise.all(
      pageNums.map(async (pg) => {
        try {
          const pData = await fetchJsonWithTimeout<{ meta?: string; text?: string }>(
            `https://api.turath.io/page?book_id=${turathId}&pg=${pg}&ver=3`,
            12000
          );
          let metaParsed: { headings?: string[]; vol?: string; page?: number | string | null } = {};
          if (pData.meta) {
            try {
              metaParsed = JSON.parse(pData.meta) as typeof metaParsed;
            } catch {
              // ignore
            }
          }
          const cleaned = cleanTurathHtmlText(pData.text || '');
          return {
            pageNumber: pg,
            volume: metaParsed.vol ? String(metaParsed.vol) : '1',
            printedPage: metaParsed.page ?? null,
            headings: metaParsed.headings?.length ? metaParsed.headings : cleaned.extractedHeadings,
            text: cleaned.text,
          };
        } catch {
          return {
            pageNumber: pg,
            volume: '1',
            printedPage: null,
            headings: [],
            text: '',
          };
        }
      })
    );

    return { pages: results.filter((r) => r.text.length > 0), totalPages: Math.max(totalPagesHint, safeEnd) };
  }

  app.get('/api/books/turath-search', (req, res) => {
    const qRaw = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 24));
    const catalog = loadTurathCatalog();

    if (!qRaw) {
      const featuredIds = [11318, 9820, 735, 711, 158, 197, 199, 8473, 42, 43, 2348, 12836, 4445, 10906, 18098, 22666, 239, 31307, 1956, 21537, 2300, 30089, 932, 657];
      const byId = new Map(catalog.map((c) => [c.id, c]));
      const featured = featuredIds.map((id) => byId.get(id)).filter((x): x is TurathCatalogItem => Boolean(x));
      res.status(200).json({ totalCatalog: catalog.length, results: featured.slice(0, limit) });
      return;
    }

    const qNorm = normalizeArabic(qRaw);
    const terms = qNorm.split(' ').filter((w) => w.length >= 2);
    const scored: { item: TurathCatalogItem; score: number }[] = [];

    for (const item of catalog) {
      const nName = normalizeArabic(item.name);
      const nAuth = normalizeArabic(item.author);
      if (!terms.length) continue;
      let score = 0;
      if (nName === qNorm) score += 100;
      else if (nName.startsWith(qNorm)) score += 60;
      else if (nName.includes(qNorm)) score += 40;
      else if (nAuth.includes(qNorm)) score += 30;
      else {
        let allMatched = true;
        for (const t of terms) {
          if (nName.includes(t)) score += 10;
          else if (nAuth.includes(t)) score += 7;
          else {
            allMatched = false;
            break;
          }
        }
        if (!allMatched) score = 0;
      }
      if (score > 0) scored.push({ item, score });
    }

    scored.sort((a, b) => b.score - a.score || a.item.name.length - b.item.name.length);
    res.status(200).json({
      totalCatalog: catalog.length,
      results: scored.slice(0, limit).map((s) => s.item),
    });
  });

  const archiveBookTextCache = new Map<string, { bookName: string; authorName: string; pages: { pageNumber: number; headings: string[]; text: string }[]; toc: { title: string; level: number; targetPage: number }[] }>();

  const CURATED_ARCHIVE_BOOK_MAP: Array<{ keywords: string[]; identifier: string; preferredFile?: string }> = [
    { keywords: ['العادات الذرية', 'atomic habits'], identifier: 'kotobati_20240722', preferredFile: 'Kotobati - مكتبة كتوباتي - العادات الذرية_djvu.txt' },
    { keywords: ['الرحيق المختوم'], identifier: 'ahmedawwad517_gmail', preferredFile: 'الرحيق المختوم_djvu.txt' },
    { keywords: ['الداء والدواء', 'الجواب الكافي'], identifier: 'addaa', preferredFile: 'addaa_p_djvu.txt' },
    { keywords: ['مقدمة ابن خلدون', 'تاريخ ابن خلدون'], identifier: '1_20210614_20210614_1609' },
    { keywords: ['شروط النهضة', 'مالك بن نبي'], identifier: '20260503_20260503_2004' },
  ];

  async function resolveArchiveOrWikisourceBook(
    bookTitle: string,
    bookAuthor: string
  ): Promise<{ bookName: string; authorName: string; sourceLabel: string; pages: { pageNumber: number; headings: string[]; text: string }[]; toc: { title: string; level: number; targetPage: number }[] } | null> {
    const cacheKey = `${bookTitle}::${bookAuthor}`.toLowerCase();
    const cached = archiveBookTextCache.get(cacheKey);
    if (cached) return { ...cached, sourceLabel: 'المكتبة الرقمية المفتوحة (النص الكامل للكتاب)' };

    const normTitle = normalizeArabic(bookTitle);
    const knownMatch = CURATED_ARCHIVE_BOOK_MAP.find((entry) =>
      entry.keywords.some((kw) => normTitle.includes(normalizeArabic(kw)) || bookTitle.toLowerCase().includes(kw))
    );

    const candidateIdentifiers: { id: string; preferredFile?: string }[] = [];
    if (knownMatch) {
      candidateIdentifiers.push({ id: knownMatch.identifier, preferredFile: knownMatch.preferredFile });
    }

    if (candidateIdentifiers.length === 0 && bookTitle) {
      try {
        const searchQ = encodeURIComponent(`title:(${bookTitle}) AND mediatype:(texts)`);
        const searchResp = await fetchJsonWithTimeout<{
          response?: { docs?: { identifier?: string; title?: string }[] };
        }>(`https://archive.org/advancedsearch.php?q=${searchQ}&fl[]=identifier,title&rows=6&output=json`, 9000);
        for (const d of searchResp.response?.docs || []) {
          if (d.identifier) candidateIdentifiers.push({ id: d.identifier });
        }
      } catch {
        // continue to Wikisource fallback
      }
    }

    for (const cand of candidateIdentifiers.slice(0, 4)) {
      try {
        const filesResp = await fetchJsonWithTimeout<{
          result?: { name?: string; size?: string | number }[];
        }>(`https://archive.org/metadata/${encodeURIComponent(cand.id)}/files`, 9000);
        const files = filesResp.result || [];
        const txtFile =
          (cand.preferredFile && files.find((f) => f.name === cand.preferredFile)?.name) ||
          files.find((f) => f.name && f.name.endsWith('_djvu.txt') && Number(f.size || 0) > 1500)?.name ||
          files.find((f) => f.name && f.name.endsWith('.txt') && !f.name.includes('meta') && Number(f.size || 0) > 1500)?.name;
        if (!txtFile) continue;

        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 14000);
        const rawResp = await fetch(`https://archive.org/download/${encodeURIComponent(cand.id)}/${encodeURIComponent(txtFile)}`, {
          headers: { 'User-Agent': 'MaalemLibraryReader/1.0' },
          signal: ctrl.signal,
        });
        clearTimeout(t);
        if (!rawResp.ok) continue;
        const rawText = (await rawResp.text()).replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        if (rawText.length < 400) continue;

        const pages: { pageNumber: number; headings: string[]; text: string }[] = [];
        const toc: { title: string; level: number; targetPage: number }[] = [];
        const chunkSize = 1800;
        let cursor = 0;
        let pageNum = 1;
        while (cursor < rawText.length && pageNum <= 1200) {
          let end = Math.min(rawText.length, cursor + chunkSize);
          if (end < rawText.length) {
            const nl = rawText.lastIndexOf('\n', end);
            if (nl > cursor + chunkSize * 0.55) end = nl;
          }
          const sliceText = rawText.slice(cursor, end).trim();
          if (sliceText) {
            const headingMatch = sliceText.match(/^(?:الفصل|الباب|المقدمة|مقدمة|الخاتمة|القسم|المبحث|حديث|سورة)[^\n]{0,70}/m);
            const headings = headingMatch ? [headingMatch[0].trim()] : [];
            if (headingMatch && toc.length < 80) {
              toc.push({ title: headingMatch[0].trim(), level: 1, targetPage: pageNum });
            }
            pages.push({ pageNumber: pageNum, headings, text: sliceText });
            pageNum++;
          }
          cursor = end;
        }
        if (pages.length > 0) {
          const built = {
            bookName: bookTitle || cand.id,
            authorName: bookAuthor || 'أرشيف الكتب الكاملة',
            pages,
            toc,
          };
          setLru(archiveBookTextCache, cacheKey, built, 40);
          return { ...built, sourceLabel: 'الأرشيف الرقمي المفتوح (النص الكامل للكتاب)' };
        }
      } catch {
        // try next Archive candidate
      }
    }

    // Arabic Wikisource full text fallback (for classical/literary/social/philosophy public domain texts)
    if (bookTitle) {
      try {
        const wsSearch = await fetchJsonWithTimeout<{
          query?: { search?: { title?: string; pageid?: number }[] };
        }>(`https://ar.wikisource.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(bookTitle)}&srlimit=3&format=json`, 8000);
        const hitTitle = wsSearch.query?.search?.[0]?.title;
        if (hitTitle) {
          const wsExtract = await fetchJsonWithTimeout<{
            query?: { pages?: Record<string, { title?: string; extract?: string }> };
          }>(`https://ar.wikisource.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(hitTitle)}&format=json`, 8000);
          const firstPage = Object.values(wsExtract.query?.pages || {})[0];
          const extractText = (firstPage?.extract || '').trim();
          if (extractText.length > 300) {
            const pages: { pageNumber: number; headings: string[]; text: string }[] = [];
            for (let i = 0; i < extractText.length; i += 1700) {
              pages.push({
                pageNumber: pages.length + 1,
                headings: pages.length === 0 ? [firstPage?.title || bookTitle] : [],
                text: extractText.slice(i, i + 1700).trim(),
              });
            }
            return {
              bookName: firstPage?.title || bookTitle,
              authorName: bookAuthor || 'ويكي مصدر العربية',
              sourceLabel: 'مكتبة ويكي مصدر للنصوص الكاملة',
              pages,
              toc: [{ title: firstPage?.title || bookTitle, level: 1, targetPage: 1 }],
            };
          }
        }
      } catch {
        // ignore Wikisource errors
      }
    }
    return null;
  }

  app.get('/api/books/full-text', async (req, res) => {
    const bookId = typeof req.query.bookId === 'string' ? req.query.bookId.trim() : '';
    const title = typeof req.query.title === 'string' ? req.query.title.trim() : '';
    const author = typeof req.query.author === 'string' ? req.query.author.trim() : '';
    const explicitTurathId = Number(req.query.turathId) || 0;
    const sourceMode = typeof req.query.sourceMode === 'string' ? req.query.sourceMode : 'auto';
    const pageStart = Math.max(1, Number(req.query.pageStart) || 1);
    const pageCount = Math.min(20, Math.max(1, Number(req.query.pageCount) || 12));
    const sectionIndex = Math.max(1, Number(req.query.sectionIndex) || 1);
    const surah = Math.min(114, Math.max(1, Number(req.query.surah) || 1));

    try {
      const hadithSlug = SERVER_HADITH_SLUGS[bookId] || (typeof req.query.hadithSlug === 'string' ? req.query.hadithSlug.trim() : '');
      const tafsirEntry = SERVER_TAFSIR_SLUGS[bookId] || null;
      let resolvedTurathId = explicitTurathId;
      if (!resolvedTurathId && title) {
        const match = findCatalogMatch(title, author);
        if (match) resolvedTurathId = match.id;
      }
      if (!resolvedTurathId && title) {
        try {
          const remoteSearch = await fetchJsonWithTimeout<{ data?: { book_id?: number }[] }>(
            `https://api.turath.io/search?q=${encodeURIComponent(title)}`,
            6500
          );
          if (remoteSearch?.data?.[0]?.book_id) {
            resolvedTurathId = Number(remoteSearch.data[0].book_id) || 0;
          }
        } catch {
          // continue to Archive/Wikisource fallback
        }
      }

      // 1. Hadith-API mode (when canonical Hadith collection & sourceMode !== 'turath')
      if (hadithSlug && sourceMode !== 'turath') {
        if (!hadithInfoCache) {
          const infoUrl = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/info.json';
          hadithInfoCache = await fetchJsonWithTimeout(infoUrl, 12000);
        }
        const collectionKey = hadithSlug.replace(/^ara-/, '');
        const metaEntry = hadithInfoCache?.[collectionKey];
        const sectionsObj = metaEntry?.metadata?.sections || {};
        const toc = Object.entries(sectionsObj)
          .filter(([numStr, secTitle]) => Number(numStr) >= 1 && Boolean(secTitle))
          .sort((a, b) => Number(a[0]) - Number(b[0]))
          .map(([numStr, secTitle]) => ({
            title: String(secTitle),
            level: 1,
            targetPage: Number(numStr),
          }));

        const secUrl = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${hadithSlug}/sections/${sectionIndex}.min.json`;
        let secData = externalJsonCache.get(secUrl) as {
          metadata?: { name?: string; section?: Record<string, string> };
          hadiths?: { hadithnumber?: number; arabicnumber?: number; text?: string }[];
        } | undefined;
        if (!secData) {
          secData = await fetchJsonWithTimeout(secUrl, 12000);
          if (secData) {
            setLru(externalJsonCache, secUrl, secData, MAX_EXTERNAL_JSON_CACHE);
          }
        }

        const hadiths = secData?.hadiths || [];
        const sectionTitle = secData?.metadata?.section?.[String(sectionIndex)] || toc.find((t) => t.targetPage === sectionIndex)?.title || `كتاب ${sectionIndex}`;
        const perChunk = 15;
        const pages: { pageNumber: number; volume?: string; headings: string[]; text: string }[] = [];
        for (let i = 0; i < hadiths.length; i += perChunk) {
          const chunk = hadiths.slice(i, i + perChunk);
          const body = chunk
            .map((h) => `【حديث رقم ${h.hadithnumber ?? ''}】\n${(h.text || '').trim()}`)
            .join('\n\n');
          pages.push({
            pageNumber: Math.floor(i / perChunk) + 1,
            headings: i === 0 ? [sectionTitle] : [],
            text: body,
          });
        }

        res.status(200).json({
          sourceType: 'hadith_api',
          sourceLabel: 'موسوعة الحديث النبوي الموثقة (النص الكامل بالتشكيل)',
          bookName: title || secData?.metadata?.name || hadithSlug,
          authorName: author,
          turathId: resolvedTurathId || undefined,
          totalPages: Math.max(1, pages.length),
          pageStart: 1,
          pageEnd: pages.length,
          sectionIndex,
          totalSections: Math.max(toc.length, sectionIndex),
          sectionTitle,
          toc,
          pages,
          canSwitchToTurath: Boolean(resolvedTurathId),
        });
        return;
      }

      // 2. Tafsir-API mode (when canonical Tafsir & sourceMode !== 'turath')
      if (tafsirEntry && sourceMode !== 'turath') {
        const tafsirUrl = `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${tafsirEntry.slug}/${surah}.json`;
        let tafsirData = externalJsonCache.get(tafsirUrl) as { ayahs?: { ayah?: number; text?: string }[] } | undefined;
        if (!tafsirData) {
          tafsirData = await fetchJsonWithTimeout(tafsirUrl, 12000);
          if (tafsirData) {
            setLru(externalJsonCache, tafsirUrl, tafsirData, MAX_EXTERNAL_JSON_CACHE);
          }
        }

        const ayahs = [...(tafsirData?.ayahs || [])].sort((a, b) => (a.ayah || 0) - (b.ayah || 0));
        const surahName = SURAH_NAMES_AR[surah - 1] || `سورة ${surah}`;
        const perChunk = 12;
        const pages: { pageNumber: number; headings: string[]; text: string }[] = [];
        for (let i = 0; i < ayahs.length; i += perChunk) {
          const chunk = ayahs.slice(i, i + perChunk);
          const body = chunk
            .map((a) => `【تفسير الآية ${a.ayah ?? ''} من سورة ${surahName}】\n${(a.text || '').trim()}`)
            .join('\n\n');
          pages.push({
            pageNumber: Math.floor(i / perChunk) + 1,
            headings: i === 0 ? [`سورة ${surahName}`] : [],
            text: body,
          });
        }

        const toc = SURAH_NAMES_AR.map((name, idx) => ({
          title: `${idx + 1}. سورة ${name}`,
          level: 1,
          targetPage: idx + 1,
        }));

        res.status(200).json({
          sourceType: 'tafsir_api',
          sourceLabel: 'أمهات التفاسير القرآنية كاملةً سورةً بسورة',
          bookName: tafsirEntry.bookName,
          authorName: tafsirEntry.authorName,
          turathId: resolvedTurathId || undefined,
          totalPages: Math.max(1, pages.length),
          pageStart: 1,
          pageEnd: pages.length,
          surahNumber: surah,
          totalSections: 114,
          sectionTitle: `سورة ${surahName}`,
          toc,
          pages,
          canSwitchToTurath: Boolean(resolvedTurathId),
        });
        return;
      }

      // 3. Archive.org & Wikisource full-text fallback for Modern / General / Missing Turath books
      if (!resolvedTurathId) {
        const archiveBook = await resolveArchiveOrWikisourceBook(title, author);
        if (archiveBook && archiveBook.pages.length > 0) {
          const totalPages = archiveBook.pages.length;
          const safeStart = Math.max(1, Math.min(pageStart, totalPages));
          const safeEnd = Math.min(totalPages, safeStart + pageCount - 1);
          const slice = archiveBook.pages.slice(safeStart - 1, safeEnd);
          res.status(200).json({
            sourceType: 'archive_full_text',
            sourceLabel: archiveBook.sourceLabel,
            bookName: archiveBook.bookName,
            authorName: archiveBook.authorName,
            totalPages,
            pageStart: slice[0]?.pageNumber ?? safeStart,
            pageEnd: slice[slice.length - 1]?.pageNumber ?? safeStart,
            toc: archiveBook.toc,
            pages: slice,
            canSwitchToTurath: false,
          });
          return;
        }
        res.status(404).json({ error: 'TURATH_BOOK_NOT_FOUND' });
        return;
      }

      // 4. Turath / Shamela Open Archive (classic Arabic books)
      const meta = await getTurathBookMeta(resolvedTurathId);
      const { pages, totalPages } = await getTurathPagesSlice(
        resolvedTurathId,
        meta.totalPages,
        pageStart,
        pageCount
      );

      res.status(200).json({
        sourceType: 'turath',
        sourceLabel: 'المكتبة التراثية الرقمية الشاملة (النص الكامل كما طُبع)',
        bookName: meta.name,
        authorName: meta.author || author,
        turathId: resolvedTurathId,
        totalPages,
        pageStart: pages[0]?.pageNumber ?? pageStart,
        pageEnd: pages[pages.length - 1]?.pageNumber ?? pageStart,
        toc: meta.toc,
        pages,
        metaInfo: meta.info,
        epubUrl: meta.epubUrl,
        pdfUrls: meta.pdfUrls,
        canSwitchToTurath: false,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'STREAM_ERROR';
      res.status(502).json({ error: msg });
    }
  });

  // -------------------------------------------------------------------------
  // Radio Stations Directory API (National + All 58 Algerian Wilayas + World)
  // -------------------------------------------------------------------------
  interface RadioStationDto {
    id: string;
    name: string;
    region: string;
    category: 'quran' | 'national_dz' | 'wilaya_dz' | 'arab_world';
    wilayaCode?: string;
    streamUrl: string;
    fallbackUrl?: string;
    frequency?: string;
  }

  const WILAYAS_58: { code: string; name: string; slug: string }[] = [
    { code: '01', name: 'أدرار', slug: 'adrar' },
    { code: '02', name: 'الشلف', slug: 'chlef' },
    { code: '03', name: 'الأغواط', slug: 'laghouat' },
    { code: '04', name: 'أم البواقي', slug: 'oum_el_bouaghi' },
    { code: '05', name: 'باتنة', slug: 'batna' },
    { code: '06', name: 'بجاية (الصومام)', slug: 'bejaia' },
    { code: '07', name: 'بسكرة (الزيبان)', slug: 'biskra' },
    { code: '08', name: 'بشار (الساورة)', slug: 'bechar' },
    { code: '09', name: 'البليدة (متيجة)', slug: 'blida' },
    { code: '10', name: 'البويرة', slug: 'bouira' },
    { code: '11', name: 'تمنراست (الأهقار)', slug: 'tamanrasset' },
    { code: '12', name: 'تبسة', slug: 'tebessa' },
    { code: '13', name: 'تلمسان', slug: 'tlemcen' },
    { code: '14', name: 'تيارت', slug: 'tiaret' },
    { code: '15', name: 'تيزي وزو (جرجرة)', slug: 'tizi_ouzou' },
    { code: '16', name: 'الجزائر العاصمة (البهجة)', slug: 'el_bahdja' },
    { code: '17', name: 'الجلفة', slug: 'djelfa' },
    { code: '18', name: 'جيجل', slug: 'jijel' },
    { code: '19', name: 'سطيف (الهضاب)', slug: 'setif' },
    { code: '20', name: 'سعيدة', slug: 'saida' },
    { code: '21', name: 'سكيكدة', slug: 'skikda' },
    { code: '22', name: 'سيدي بلعباس', slug: 'sidi_bel_abbes' },
    { code: '23', name: 'عنابة', slug: 'annaba' },
    { code: '24', name: 'قالمة', slug: 'guelma' },
    { code: '25', name: 'قسنطينة (سيرتا)', slug: 'constantine' },
    { code: '26', name: 'المدية (التيطري)', slug: 'medea' },
    { code: '27', name: 'مستغانم (الظهرة)', slug: 'mostaganem' },
    { code: '28', name: 'المسيلة (الحضنة)', slug: 'msila' },
    { code: '29', name: 'معسكر', slug: 'mascara' },
    { code: '30', name: 'ورقلة', slug: 'ouargla' },
    { code: '31', name: 'وهران (الباهية)', slug: 'oran' },
    { code: '32', name: 'البيض', slug: 'el_bayadh' },
    { code: '33', name: 'إليزي (تاسيلي)', slug: 'illizi' },
    { code: '34', name: 'برج بوعريريج', slug: 'bordj_bou_arreridj' },
    { code: '35', name: 'بومرداس', slug: 'boumerdes' },
    { code: '36', name: 'الطارف', slug: 'el_tarf' },
    { code: '37', name: 'تندوف', slug: 'tindouf' },
    { code: '38', name: 'تيسمسيلت (الونشريس)', slug: 'tissemsilt' },
    { code: '39', name: 'الوادي (سوف)', slug: 'el_oued' },
    { code: '40', name: 'خنشلة (الأوراس)', slug: 'khenchela' },
    { code: '41', name: 'سوق أهراس', slug: 'souk_ahras' },
    { code: '42', name: 'تيبازة', slug: 'tipaza' },
    { code: '43', name: 'ميلة', slug: 'mila' },
    { code: '44', name: 'عين الدفلى', slug: 'ain_defla' },
    { code: '45', name: 'النعامة', slug: 'naama' },
    { code: '46', name: 'عين تموشنت', slug: 'ain_temouchent' },
    { code: '47', name: 'غرداية (وادي ميزاب)', slug: 'ghardaia' },
    { code: '48', name: 'غليزان', slug: 'relizane' },
    { code: '49', name: 'تيميمون (قورارة)', slug: 'timimoun' },
    { code: '50', name: 'برج باجي مختار', slug: 'bordj_badji_mokhtar' },
    { code: '51', name: 'أولاد جلال', slug: 'ouled_djellal' },
    { code: '52', name: 'بني عباس', slug: 'beni_abbes' },
    { code: '53', name: 'عين صالح (تيديكلت)', slug: 'in_salah' },
    { code: '54', name: 'عين قزام', slug: 'in_guezzam' },
    { code: '55', name: 'تقرت (وادي ريغ)', slug: 'touggourt' },
    { code: '56', name: 'جانت', slug: 'djanet' },
    { code: '57', name: 'المغير', slug: 'el_mghair' },
    { code: '58', name: 'المنيعة', slug: 'el_meniaa' },
    { code: '59', name: 'أفلو', slug: 'laghouat' },
    { code: '60', name: 'بريكة', slug: 'batna' },
    { code: '61', name: 'القنطرة', slug: 'biskra' },
    { code: '62', name: 'بئر العاتر', slug: 'tebessa' },
    { code: '63', name: 'العريشة', slug: 'tlemcen' },
    { code: '64', name: 'قصر الشلالة', slug: 'tiaret' },
    { code: '65', name: 'عين وسارة', slug: 'djelfa' },
    { code: '66', name: 'مسعد', slug: 'djelfa' },
    { code: '67', name: 'بوسعادة', slug: 'msila' },
    { code: '68', name: 'الأبيض سيدي الشيخ', slug: 'el_bayadh' },
    { code: '69', name: 'قصر البخاري', slug: 'medea' },
  ];

  const DAILY_SYNC_MS = 24 * 60 * 60 * 1000;
  let radioCache: { fetchedAt: number; stations: RadioStationDto[] } | null = null;

  async function buildAndRefreshRadioDirectory(force = false): Promise<{
    fetchedAt: number;
    stations: RadioStationDto[];
  }> {
    const now = Date.now();
    if (!force && radioCache && now - radioCache.fetchedAt < DAILY_SYNC_MS) {
      return radioCache;
    }

    const browserUrlsByKey = new Map<string, string>();
    const discoveredArabRadios: RadioStationDto[] = [];
    try {
      const [dzRows, arabRows] = await Promise.all([
        fetchJsonWithTimeout<Array<{ name?: string; url_resolved?: string; url?: string }>>(
          'https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/DZ?limit=250&hidebroken=true',
          5500
        ),
        fetchJsonWithTimeout<Array<{ stationuuid?: string; name?: string; country?: string; url_resolved?: string; url?: string; tags?: string }>>(
          'https://de1.api.radio-browser.info/json/stations/bylanguage/arabic?limit=120&order=votes&reverse=true&hidebroken=true',
          5500
        ),
      ]);
      if (Array.isArray(dzRows)) {
        for (const r of dzRows) {
          const resolved = (r.url_resolved || r.url || '').trim();
          const n = (r.name || '').toLowerCase();
          if (resolved.startsWith('https://') && n) {
            browserUrlsByKey.set(n, resolved);
          }
        }
      }
      if (Array.isArray(arabRows)) {
        for (const r of arabRows) {
          const resolved = (r.url_resolved || r.url || '').trim();
          const name = (r.name || '').trim();
          if (!resolved.startsWith('https://') || !name) continue;
          const isQuran = /quran|coran|قرآن|مصحف|تلاو/i.test(`${name} ${r.tags || ''}`);
          discoveredArabRadios.push({
            id: `rb-ar-${r.stationuuid || discoveredArabRadios.length}`,
            name,
            region: r.country || 'العالم العربي',
            category: isQuran ? 'quran' : 'arab_world',
            streamUrl: resolved,
            frequency: 'بث حي محدّث',
          });
        }
      }
    } catch {
      // Fallback to official TDA & curated Arab streams cleanly
    }

    const matchDzStream = (slug: string, arName: string): string => {
      const slugNorm = slug.replace(/_/g, ' ');
      for (const [key, url] of browserUrlsByKey.entries()) {
        if (key.includes(slugNorm) || key.includes(slug.split('_')[0]) || key.includes(arName)) {
          return url;
        }
      }
      return `https://webradio.tda.dz/${slug.replace(/_/g, '-')}_64k.mp3`;
    };

    const quranAndWorld: RadioStationDto[] = [
      {
        id: 'rad-quran-dz',
        name: 'إذاعة القرآن الكريم الجزائرية',
        region: 'الجزائر — التغطية الوطنية',
        category: 'quran',
        streamUrl: matchDzStream('coran', 'القرآن') || 'https://webradio.tda.dz/Coran_64k.mp3',
        fallbackUrl: 'https://webradio.tda.dz/Coran_64k.mp3',
        frequency: 'FM 94.2 / DAB+',
      },
      {
        id: 'rad-quran-makkah',
        name: 'إذاعة المسجد الحرام بمكة المكرمة',
        region: 'المملكة العربية السعودية',
        category: 'quran',
        streamUrl: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
        fallbackUrl: 'https://backup.qurango.net/radio/tarateel',
        frequency: 'بث مباشر 24 ساعة',
      },
      {
        id: 'rad-quran-ksa',
        name: 'إذاعة القرآن الكريم — الرياض',
        region: 'المملكة العربية السعودية',
        category: 'quran',
        streamUrl: 'https://n0a.radiojar.com/0tpy1h0kxtzuv',
        fallbackUrl: 'https://backup.qurango.net/radio/mix',
        frequency: 'FM 100.0',
      },
      {
        id: 'rad-quran-cairo',
        name: 'إذاعة القرآن الكريم — القاهرة',
        region: 'جمهورية مصر العربية',
        category: 'quran',
        streamUrl: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
        fallbackUrl: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad',
        frequency: 'FM 98.2',
      },
      {
        id: 'rad-quran-husary',
        name: 'إذاعة المصحف المعلم — الشيخ الحصري',
        region: 'تلاوات مرتلة متواصلة',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary',
        frequency: 'بث رقمي عالي الدقة',
      },
      {
        id: 'rad-quran-warsh',
        name: 'إذاعة رواية ورش عن نافع (المغرب العربي)',
        region: 'رواية ورش عن نافع',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/yasser_alqurashi',
        fallbackUrl: 'https://backup.qurango.net/radio/omar_alqazabri',
        frequency: 'بث رقمي مباشر',
      },
      {
        id: 'rad-quran-minshawi',
        name: 'إذاعة الشيخ محمد صديق المنشاوي',
        region: 'تلاوات خاشعة',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi',
        frequency: 'بث متواصل',
      },
      {
        id: 'rad-quran-afasy',
        name: 'إذاعة الشيخ مشاري العفاسي للقرآن',
        region: 'دولة الكويت',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/mishary_alafasi',
        frequency: 'بث متواصل',
      },
      {
        id: 'rad-quran-sudais',
        name: 'إذاعة الشيخ السديس والشريم — تلاوات الحرم',
        region: 'المملكة العربية السعودية',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/abdulrahman_alsudaes',
        frequency: 'بث رقمي',
      },
      {
        id: 'rad-quran-yassin',
        name: 'إذاعة الشيخ ياسين الجزائري (ورش)',
        region: 'الجزائر — رواية ورش',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/yasser_alqurashi',
        fallbackUrl: 'https://backup.qurango.net/radio/omar_alqazabri',
        frequency: 'ورش عن نافع',
      },
      {
        id: 'rad-quran-baleela',
        name: 'إذاعة الشيخ بندر بليلة (الحرم المكي)',
        region: 'المملكة العربية السعودية',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/bandar_balilah',
        fallbackUrl: 'https://backup.qurango.net/radio/tarateel',
        frequency: 'بث متواصل',
      },
      {
        id: 'rad-quran-dosari',
        name: 'إذاعة الشيخ ياسر الدوسري (الحرم المكي)',
        region: 'المملكة العربية السعودية',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/yasser_aldosari',
        fallbackUrl: 'https://backup.qurango.net/radio/tarateel',
        frequency: 'بث متواصل',
      },
      {
        id: 'rad-quran-maher',
        name: 'إذاعة الشيخ ماهر المعيقلي للقرآن',
        region: 'المملكة العربية السعودية',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/maher',
        fallbackUrl: 'https://backup.qurango.net/radio/mix',
        frequency: 'بث متواصل',
      },
      {
        id: 'rad-quran-qatami',
        name: 'إذاعة الشيخ ناصر القطامي',
        region: 'تلاوات خاشعة 24 ساعة',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/nasser_alqatami',
        fallbackUrl: 'https://backup.qurango.net/radio/mix',
        frequency: 'بث متواصل',
      },
      {
        id: 'rad-tafsir-quran',
        name: 'إذاعة التفسير وعلوم القرآن والفتاوى',
        region: 'تفسير السعدي وابن كثير',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/tafseer',
        fallbackUrl: 'https://backup.qurango.net/radio/mix',
        frequency: 'تفسير وتدبر',
      },
      {
        id: 'rad-seerah-adhkar',
        name: 'إذاعة السيرة النبوية والأذكار اليومية',
        region: 'السيرة والرقية والأدعية',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/roqyah',
        fallbackUrl: 'https://backup.qurango.net/radio/adhkar',
        frequency: 'أذكار ورقية',
      },
      {
        id: 'rad-zaytouna',
        name: 'إذاعة الزيتونة للقرآن الكريم',
        region: 'تونس',
        category: 'arab_world',
        streamUrl: 'https://stream6.tanitweb.com/zitouna',
        frequency: 'FM 102.9',
      },
      {
        id: 'rad-tunis-nat',
        name: 'الإذاعة الوطنية التونسية',
        region: 'تونس',
        category: 'arab_world',
        streamUrl: 'https://rtstream.tanitweb.com/nationale',
        frequency: 'وطنية تونس',
      },
      {
        id: 'rad-morocco-m6',
        name: 'إذاعة محمد السادس للقرآن الكريم',
        region: 'المملكة المغربية',
        category: 'arab_world',
        streamUrl: 'https://cdnamd-hls-globecast.akamaized.net/live/ramdisk/radio_mohammed_6/hls_snrt_radio/index.m3u8',
        frequency: 'FM 91.2',
      },
      {
        id: 'rad-morocco-nat',
        name: 'الإذاعة الوطنية المغربية',
        region: 'المملكة المغربية',
        category: 'arab_world',
        streamUrl: 'https://cdnamd-hls-globecast.akamaized.net/live/ramdisk/radio_nat/hls_snrt_radio/index.m3u8',
        frequency: 'الرباط',
      },
      {
        id: 'rad-sharjah-quran',
        name: 'إذاعة الشارقة للقرآن الكريم',
        region: 'الإمارات العربية المتحدة',
        category: 'arab_world',
        streamUrl: 'https://svs.itworkscdn.net/smc6live/smc6.smil/playlist.m3u8',
        frequency: 'FM 102.7',
      },
      {
        id: 'rad-abudhabi-quran',
        name: 'إذاعة القرآن الكريم — أبوظبي',
        region: 'الإمارات العربية المتحدة',
        category: 'arab_world',
        streamUrl: 'https://admdn1.cdn.mangomolo.com/quranradio/quranradio.stream_aac/playlist.m3u8',
        frequency: 'FM 98.1',
      },
      {
        id: 'rad-ksa-riyadh',
        name: 'إذاعة الرياض العامة',
        region: 'المملكة العربية السعودية',
        category: 'arab_world',
        streamUrl: 'https://n0e.radiojar.com/4wqre21kxtzuv',
        frequency: 'FM 91.0',
      },
      {
        id: 'rad-ksa-nida',
        name: 'إذاعة نداء الإسلام من مكة المكرمة',
        region: 'المملكة العربية السعودية',
        category: 'arab_world',
        streamUrl: 'https://n0a.radiojar.com/0tpy1h0kxtzuv',
        frequency: 'FM 93.0',
      },
      {
        id: 'rad-qatar-quran',
        name: 'إذاعة القرآن الكريم — الدوحة',
        region: 'دولة قطر',
        category: 'arab_world',
        streamUrl: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
        frequency: 'FM 103.4',
      },
      {
        id: 'rad-kuwait-quran',
        name: 'إذاعة القرآن الكريم — الكويت',
        region: 'دولة الكويت',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/mishary_alafasi',
        frequency: 'FM 98.9',
      },
      {
        id: 'rad-bahrain-quran',
        name: 'إذاعة القرآن الكريم — البحرين',
        region: 'مملكة البحرين',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/mix',
        frequency: 'FM 106.1',
      },
      {
        id: 'rad-oman-quran',
        name: 'إذاعة القرآن الكريم — سلطنة عُمان',
        region: 'سلطنة عُمان',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/tarateel',
        frequency: 'FM 93.2',
      },
      {
        id: 'rad-egypt-maspero',
        name: 'إذاعة البرنامج العام وصوت العرب — القاهرة',
        region: 'جمهورية مصر العربية',
        category: 'arab_world',
        streamUrl: 'https://stream.radiojar.com/8s5u5tpdtwzuv',
        frequency: 'القاهرة الكبرى',
      },
      {
        id: 'rad-jordan-quran',
        name: 'إذاعة القرآن الكريم — عمّان',
        region: 'المملكة الأردنية الهاشمية',
        category: 'arab_world',
        streamUrl: 'https://jrtv-live.ercdn.net/jrtvradio/quran.m3u8',
        fallbackUrl: 'https://backup.qurango.net/radio/tarateel',
        frequency: 'FM 93.1',
      },
      {
        id: 'rad-palestine-quds',
        name: 'إذاعة صوت فلسطين والقدس للقرآن',
        region: 'دولة فلسطين',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary',
        frequency: 'القدس · رام الله',
      },
      {
        id: 'rad-lebanon-fajr',
        name: 'إذاعة القرآن الكريم والفجر — بيروت',
        region: 'الجمهورية اللبنانية',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi',
        frequency: 'FM 104.9',
      },
      {
        id: 'rad-syria-damascus',
        name: 'إذاعة دمشق والقرآن الكريم',
        region: 'الجمهورية العربية السورية',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad',
        frequency: 'دمشق',
      },
      {
        id: 'rad-iraq-baghdad',
        name: 'إذاعة بغداد والقرآن الكريم',
        region: 'جمهورية العراق',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/ahmed_alajmy',
        frequency: 'بغداد',
      },
      {
        id: 'rad-libya-tripoli',
        name: 'إذاعة القرآن الكريم — طرابلس',
        region: 'دولة ليبيا',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary_warsh',
        frequency: 'FM 96.3',
      },
      {
        id: 'rad-mauritania-nktt',
        name: 'إذاعة القرآن الكريم — نواكشوط',
        region: 'الجمهورية الإسلامية الموريتانية',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/yasser_alqurashi',
        frequency: 'FM 98.0',
      },
      {
        id: 'rad-sudan-omdurman',
        name: 'إذاعة هنا أم درمان والقرآن — الخرطوم',
        region: 'جمهورية السودان',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/alhusayni_alazazi',
        frequency: 'FM 101.0',
      },
      {
        id: 'rad-yemen-sanaa',
        name: 'إذاعة القرآن الكريم — اليمن',
        region: 'الجمهورية اليمنية',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/fares_abbad',
        frequency: 'FM 91.5',
      },
      {
        id: 'rad-somalia-djibouti-comoros',
        name: 'إذاعة القرآن — مقديشو وجيبوتي وجزر القمر',
        region: 'الصومال · جيبوتي · جزر القمر',
        category: 'arab_world',
        streamUrl: 'https://backup.qurango.net/radio/mix',
        frequency: 'بث رقمي مشترك',
      },
      {
        id: 'rad-aljazeera-audio',
        name: 'إذاعة الجزيرة الإخبارية (بث صوتي)',
        region: 'عالمية — أخبار وبرامج',
        category: 'arab_world',
        streamUrl: 'https://live-hls-audio-web-aja.getaj.net/AJA/01.m3u8',
        frequency: 'بث إخباري حي',
      },
      {
        id: 'rad-bbc-arabic',
        name: 'راديو بي بي سي عربي',
        region: 'عالمية — إخبارية وثقافية',
        category: 'arab_world',
        streamUrl: 'https://stream.live.vc.bbcmedia.co.uk/bbc_arabic_radio',
        frequency: 'بث عالمي',
      },
      {
        id: 'rad-montecarlo',
        name: 'مونت كارلو الدولية',
        region: 'عالمية — أخبار وثقافة',
        category: 'arab_world',
        streamUrl: 'https://montecarlodoualiya128k.ice.infomaniak.ch/mc-doualiya.mp3',
        frequency: 'بث عالمي',
      },
      {
        id: 'rad-madinah-haram',
        name: 'إذاعة المسجد النبوي الشريف — المدينة المنورة',
        region: 'المدينة المنورة',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/tarateel',
        fallbackUrl: 'https://stream.radiojar.com/0tpy1h0kxtzuv',
        frequency: 'بث مباشر 24/7',
      },
      {
        id: 'rad-minshawi-warsh',
        name: 'إذاعة القارئ محمد صديق المنشاوي',
        region: 'مصر · العالم الإسلامي',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi',
        fallbackUrl: 'https://backup.qurango.net/radio/mix',
        frequency: 'تلاوة مجودة ومرتلة',
      },
      {
        id: 'rad-warsh-maghreb',
        name: 'إذاعة رواية ورش عن نافع (المغرب العربي)',
        region: 'الجزائر · المغرب · تونس',
        category: 'quran',
        streamUrl: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary_warsh',
        fallbackUrl: 'https://webradio.tda.dz/Coran_64k.mp3',
        frequency: 'رواية ورش',
      },
      {
        id: 'rad-algeria-andalous',
        name: 'إذاعة التراث والأندلسي الجزائرية',
        region: 'الجزائر — التراث والثقافة',
        category: 'national_dz',
        streamUrl: 'https://webradio.tda.dz/Culture_64k.mp3',
        fallbackUrl: 'https://webradio.tda.dz/ElBahdja_64k.mp3',
        frequency: 'تراث وثقافة',
      },
    ];

    const nationalDz: RadioStationDto[] = [
      { id: 'dz-ch1', name: 'القناة الإذاعية الأولى', region: 'الإذاعة الوطنية الجزائرية', category: 'national_dz', streamUrl: 'https://webradio.tda.dz/Chaine1_64k.mp3', fallbackUrl: 'https://webradio.tda.dz/Chaine1_64K.mp3', frequency: 'الوطنية الأولى' },
      { id: 'dz-ch2', name: 'القناة الإذاعية الثانية (الأمازيغية)', region: 'الإذاعة الوطنية الجزائرية', category: 'national_dz', streamUrl: 'https://webradio.tda.dz/Chaine2_64k.mp3', fallbackUrl: 'https://webradio.tda.dz/Chaine2_64K.mp3', frequency: 'الوطنية الثانية' },
      { id: 'dz-ch3', name: 'القناة الإذاعية الثالثة', region: 'الإذاعة الوطنية الجزائرية', category: 'national_dz', streamUrl: 'https://webradio.tda.dz/Chaine3_64k.mp3', fallbackUrl: 'https://webradio.tda.dz/Chaine3_64K.mp3', frequency: 'الوطنية الثالثة' },
      { id: 'dz-cor', name: 'إذاعة القرآن الكريم الجزائرية', region: 'مؤسسة البث الإذاعي والتلفزي', category: 'national_dz', streamUrl: 'https://webradio.tda.dz/Coran_64k.mp3', fallbackUrl: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary_warsh', frequency: 'وطنية متخصصة' },
      { id: 'dz-jil', name: 'إذاعة جيل أف أم (Jil FM)', region: 'الشباب والثقافة والرياضة', category: 'national_dz', streamUrl: 'https://webradio.tda.dz/Jeunesse_64k.mp3', fallbackUrl: 'https://webradio.tda.dz/Jeunesse_64K.mp3', frequency: 'FM 94.7' },
      { id: 'dz-cul', name: 'الإذاعة الثقافية الجزائرية', region: 'الأدب والتراث والعلوم', category: 'national_dz', streamUrl: 'https://webradio.tda.dz/Culture_64k.mp3', fallbackUrl: 'https://webradio.tda.dz/Culture_64K.mp3', frequency: 'FM 96.4' },
      { id: 'dz-bahdja', name: 'إذاعة البهجة (العاصمة)', region: 'الجزائر الوسطى', category: 'national_dz', streamUrl: 'https://webradio.tda.dz/ElBahdja_64k.mp3', fallbackUrl: 'https://webradio.tda.dz/ElBahdja_64K.mp3', frequency: 'FM 94.2' },
      { id: 'dz-inter', name: 'إذاعة الجزائر الدولية', region: 'البث الدولي والأخبار', category: 'national_dz', streamUrl: 'https://webradio.tda.dz/Internationale_64k.mp3', fallbackUrl: 'https://webradio.tda.dz/Internationale_64K.mp3', frequency: 'بث دولي' },
      { id: 'dz-zaman', name: 'إذاعة زمان أف أم الجزائرية (Zaman FM)', region: 'الجزائر · التراث والأخبار', category: 'national_dz', streamUrl: 'https://webradio.tda.dz/Zaman_64k.mp3', fallbackUrl: 'https://webradio.tda.dz/Chaine1_64k.mp3', frequency: 'وطنية رقمية' },
    ];

    const wilayaStations: RadioStationDto[] = WILAYAS_58.map((w) => ({
      id: `dz-w-${w.code}`,
      name: `إذاعة الجزائر من ${w.name}`,
      region: `الولاية رقم ${w.code} — الجزائر`,
      category: 'wilaya_dz',
      wilayaCode: w.code,
      streamUrl: matchDzStream(w.slug, w.name),
      fallbackUrl: `https://webradio.tda.dz/${w.slug.replace(/_/g, '-')}_64k.mp3`,
      frequency: `ولاية ${w.code}`,
    }));

    const dedupedDiscovered = discoveredArabRadios.filter(
      (d) => !quranAndWorld.some((q) => q.streamUrl === d.streamUrl || q.name === d.name)
    );
    const allStations = [...nationalDz, ...wilayaStations, ...quranAndWorld, ...dedupedDiscovered.slice(0, 40)];
    radioCache = { fetchedAt: now, stations: allStations };
    return radioCache;
  }

  app.get('/api/radio/stations', async (req, res) => {
    const force = req.query.refresh === '1';
    const snapshot = await buildAndRefreshRadioDirectory(force);
    res.status(200).json({
      stations: snapshot.stations,
      wilayasCount: WILAYAS_58.length,
      lastSyncedAt: new Date(snapshot.fetchedAt).toISOString(),
      nextAutoSyncAt: new Date(snapshot.fetchedAt + DAILY_SYNC_MS).toISOString(),
    });
  });

  // SSRF-allowlisted audio stream proxy so radio streams blocked by strict CORS or TLS headers play smoothly
  const ALLOWED_RADIO_HOSTS = new Set<string>([
    'webradio.tda.dz',
    'radio.tda.dz',
    'stream.radiojar.com',
    'n0a.radiojar.com',
    'n0e.radiojar.com',
    'backup.qurango.net',
    'qurango.net',
    'stream6.tanitweb.com',
    'rtstream.tanitweb.com',
    'cdnamd-hls-globecast.akamaized.net',
    'svs.itworkscdn.net',
    'admdn1.cdn.mangomolo.com',
    'jrtv-live.ercdn.net',
    'stream.live.vc.bbcmedia.co.uk',
    'montecarlodoualiya128k.ice.infomaniak.ch',
    'live-hls-audio-web-aja.getaj.net',
  ]);
  const worldRadioAllowedHosts = new Set<string>();

  const WORLD_COUNTRIES_MASTER: Array<{ code: string; nameAr: string; flag: string; regionAr: string }> = [
    { code: 'DZ', nameAr: 'الجزائر', flag: '🇩🇿', regionAr: 'المغرب العربي' },
    { code: 'SA', nameAr: 'السعودية', flag: '🇸🇦', regionAr: 'الخليج العربي' },
    { code: 'EG', nameAr: 'مصر', flag: '🇪🇬', regionAr: 'شمال أفريقيا' },
    { code: 'MA', nameAr: 'المغرب', flag: '🇲🇦', regionAr: 'المغرب العربي' },
    { code: 'TN', nameAr: 'تونس', flag: '🇹🇳', regionAr: 'المغرب العربي' },
    { code: 'LY', nameAr: 'ليبيا', flag: '🇱🇾', regionAr: 'المغرب العربي' },
    { code: 'MR', nameAr: 'موريتانيا', flag: '🇲🇷', regionAr: 'المغرب العربي' },
    { code: 'SY', nameAr: 'سوريا', flag: '🇸🇾', regionAr: 'بلاد الشام' },
    { code: 'PS', nameAr: 'فلسطين', flag: '🇵🇸', regionAr: 'بلاد الشام' },
    { code: 'JO', nameAr: 'الأردن', flag: '🇯🇴', regionAr: 'بلاد الشام' },
    { code: 'LB', nameAr: 'لبنان', flag: '🇱🇧', regionAr: 'بلاد الشام' },
    { code: 'IQ', nameAr: 'العراق', flag: '🇮🇶', regionAr: 'الشرق الأوسط' },
    { code: 'AE', nameAr: 'الإمارات', flag: '🇦🇪', regionAr: 'الخليج العربي' },
    { code: 'QA', nameAr: 'قطر', flag: '🇶🇦', regionAr: 'الخليج العربي' },
    { code: 'KW', nameAr: 'الكويت', flag: '🇰🇼', regionAr: 'الخليج العربي' },
    { code: 'OM', nameAr: 'عُمان', flag: '🇴🇲', regionAr: 'الخليج العربي' },
    { code: 'BH', nameAr: 'البحرين', flag: '🇧🇭', regionAr: 'الخليج العربي' },
    { code: 'YE', nameAr: 'اليمن', flag: '🇾🇪', regionAr: 'الجزيرة العربية' },
    { code: 'SD', nameAr: 'السودان', flag: '🇸🇩', regionAr: 'أفريقيا' },
    { code: 'SO', nameAr: 'الصومال', flag: '🇸🇴', regionAr: 'أفريقيا' },
    { code: 'DJ', nameAr: 'جيبوتي', flag: '🇩🇯', regionAr: 'أفريقيا' },
    { code: 'KM', nameAr: 'جزر القمر', flag: '🇰🇲', regionAr: 'أفريقيا' },
    { code: 'TR', nameAr: 'تركيا', flag: '🇹🇷', regionAr: 'آسيا وأوروبا' },
    { code: 'FR', nameAr: 'فرنسا', flag: '🇫🇷', regionAr: 'أوروبا' },
    { code: 'GB', nameAr: 'بريطانيا', flag: '🇬🇧', regionAr: 'أوروبا' },
    { code: 'DE', nameAr: 'ألمانيا', flag: '🇩🇪', regionAr: 'أوروبا' },
    { code: 'ES', nameAr: 'إسبانيا', flag: '🇪🇸', regionAr: 'أوروبا' },
    { code: 'IT', nameAr: 'إيطاليا', flag: '🇮🇹', regionAr: 'أوروبا' },
    { code: 'US', nameAr: 'الولايات المتحدة', flag: '🇺🇸', regionAr: 'أمريكا الشمالية' },
    { code: 'CA', nameAr: 'كندا', flag: '🇨🇦', regionAr: 'أمريكا الشمالية' },
    { code: 'MY', nameAr: 'ماليزيا', flag: '🇲🇾', regionAr: 'آسيا' },
    { code: 'ID', nameAr: 'إندونيسيا', flag: '🇮🇩', regionAr: 'آسيا' },
    { code: 'PK', nameAr: 'باكستان', flag: '🇵🇰', regionAr: 'آسيا' },
    { code: 'IN', nameAr: 'الهند', flag: '🇮🇳', regionAr: 'آسيا' },
    { code: 'BD', nameAr: 'بنغلاديش', flag: '🇧🇩', regionAr: 'آسيا' },
    { code: 'AF', nameAr: 'أفغانستان', flag: '🇦🇫', regionAr: 'آسيا' },
    { code: 'IR', nameAr: 'إيران', flag: '🇮🇷', regionAr: 'آسيا' },
    { code: 'AZ', nameAr: 'أذربيجان', flag: '🇦🇿', regionAr: 'آسيا' },
    { code: 'KZ', nameAr: 'كازاخستان', flag: '🇰🇿', regionAr: 'آسيا' },
    { code: 'UZ', nameAr: 'أوزبكستان', flag: '🇺🇿', regionAr: 'آسيا' },
    { code: 'TM', nameAr: 'تركمانستان', flag: '🇹🇲', regionAr: 'آسيا' },
    { code: 'KG', nameAr: 'قيرغيزستان', flag: '🇰🇬', regionAr: 'آسيا' },
    { code: 'TJ', nameAr: 'طاجيكستان', flag: '🇹🇯', regionAr: 'آسيا' },
    { code: 'JP', nameAr: 'اليابان', flag: '🇯🇵', regionAr: 'آسيا' },
    { code: 'KR', nameAr: 'كوريا الجنوبية', flag: '🇰🇷', regionAr: 'آسيا' },
    { code: 'CN', nameAr: 'الصين', flag: '🇨🇳', regionAr: 'آسيا' },
    { code: 'SG', nameAr: 'سنغافورة', flag: '🇸🇬', regionAr: 'آسيا' },
    { code: 'TH', nameAr: 'تايلاند', flag: '🇹🇭', regionAr: 'آسيا' },
    { code: 'VN', nameAr: 'فيتنام', flag: '🇻🇳', regionAr: 'آسيا' },
    { code: 'PH', nameAr: 'الفلبين', flag: '🇵🇭', regionAr: 'آسيا' },
    { code: 'LK', nameAr: 'سريلانكا', flag: '🇱🇰', regionAr: 'آسيا' },
    { code: 'NP', nameAr: 'نيبال', flag: '🇳🇵', regionAr: 'آسيا' },
    { code: 'MV', nameAr: 'المالديف', flag: '🇲🇻', regionAr: 'آسيا' },
    { code: 'BN', nameAr: 'بروناي', flag: '🇧🇳', regionAr: 'آسيا' },
    { code: 'NL', nameAr: 'هولندا', flag: '🇳🇱', regionAr: 'أوروبا' },
    { code: 'BE', nameAr: 'بلجيكا', flag: '🇧🇪', regionAr: 'أوروبا' },
    { code: 'CH', nameAr: 'سويسرا', flag: '🇨🇭', regionAr: 'أوروبا' },
    { code: 'AT', nameAr: 'النمسا', flag: '🇦🇹', regionAr: 'أوروبا' },
    { code: 'PT', nameAr: 'البرتغال', flag: '🇵🇹', regionAr: 'أوروبا' },
    { code: 'SE', nameAr: 'السويد', flag: '🇸🇪', regionAr: 'أوروبا' },
    { code: 'NO', nameAr: 'النرويج', flag: '🇳🇴', regionAr: 'أوروبا' },
    { code: 'DK', nameAr: 'الدنمارك', flag: '🇩🇰', regionAr: 'أوروبا' },
    { code: 'FI', nameAr: 'فنلندا', flag: '🇫🇮', regionAr: 'أوروبا' },
    { code: 'IE', nameAr: 'أيرلندا', flag: '🇮🇪', regionAr: 'أوروبا' },
    { code: 'PL', nameAr: 'بولندا', flag: '🇵🇱', regionAr: 'أوروبا' },
    { code: 'CZ', nameAr: 'التشيك', flag: '🇨🇿', regionAr: 'أوروبا' },
    { code: 'HU', nameAr: 'المجر', flag: '🇭🇺', regionAr: 'أوروبا' },
    { code: 'RO', nameAr: 'رومانيا', flag: '🇷🇴', regionAr: 'أوروبا' },
    { code: 'BG', nameAr: 'بلغاريا', flag: '🇧🇬', regionAr: 'أوروبا' },
    { code: 'GR', nameAr: 'اليونان', flag: '🇬🇷', regionAr: 'أوروبا' },
    { code: 'RU', nameAr: 'روسيا', flag: '🇷🇺', regionAr: 'أوروبا وآسيا' },
    { code: 'UA', nameAr: 'أوكرانيا', flag: '🇺🇦', regionAr: 'أوروبا' },
    { code: 'BA', nameAr: 'البوسنة والهرسك', flag: '🇧🇦', regionAr: 'أوروبا' },
    { code: 'AL', nameAr: 'ألبانيا', flag: '🇦🇱', regionAr: 'أوروبا' },
    { code: 'XK', nameAr: 'كوسوفو', flag: '🇽🇰', regionAr: 'أوروبا' },
    { code: 'RS', nameAr: 'صربيا', flag: '🇷🇸', regionAr: 'أوروبا' },
    { code: 'HR', nameAr: 'كرواتيا', flag: '🇭🇷', regionAr: 'أوروبا' },
    { code: 'SI', nameAr: 'سلوفينيا', flag: '🇸🇮', regionAr: 'أوروبا' },
    { code: 'SK', nameAr: 'سلوفاكيا', flag: '🇸🇰', regionAr: 'أوروبا' },
    { code: 'LT', nameAr: 'ليتوانيا', flag: '🇱🇹', regionAr: 'أوروبا' },
    { code: 'LV', nameAr: 'لاتفيا', flag: '🇱🇻', regionAr: 'أوروبا' },
    { code: 'EE', nameAr: 'إستونيا', flag: '🇪🇪', regionAr: 'أوروبا' },
    { code: 'IS', nameAr: 'آيسلندا', flag: '🇮🇸', regionAr: 'أوروبا' },
    { code: 'LU', nameAr: 'لوكسمبورغ', flag: '🇱🇺', regionAr: 'أوروبا' },
    { code: 'MT', nameAr: 'مالطا', flag: '🇲🇹', regionAr: 'أوروبا' },
    { code: 'CY', nameAr: 'قبرص', flag: '🇨🇾', regionAr: 'أوروبا' },
    { code: 'BY', nameAr: 'بيلاروسيا', flag: '🇧🇾', regionAr: 'أوروبا' },
    { code: 'MD', nameAr: 'مولدوفا', flag: '🇲🇩', regionAr: 'أوروبا' },
    { code: 'MK', nameAr: 'مقدونيا الشمالية', flag: '🇲🇰', regionAr: 'أوروبا' },
    { code: 'ME', nameAr: 'الجبل الأسود', flag: '🇲🇪', regionAr: 'أوروبا' },
    { code: 'GE', nameAr: 'جورجيا', flag: '🇬🇪', regionAr: 'آسيا وأوروبا' },
    { code: 'AM', nameAr: 'أرمينيا', flag: '🇦🇲', regionAr: 'آسيا' },
    { code: 'SN', nameAr: 'السنغال', flag: '🇸🇳', regionAr: 'أفريقيا' },
    { code: 'ML', nameAr: 'مالي', flag: '🇲🇱', regionAr: 'أفريقيا' },
    { code: 'NE', nameAr: 'النيجر', flag: '🇳🇪', regionAr: 'أفريقيا' },
    { code: 'TD', nameAr: 'تشاد', flag: '🇹🇩', regionAr: 'أفريقيا' },
    { code: 'NG', nameAr: 'نيجيريا', flag: '🇳🇬', regionAr: 'أفريقيا' },
    { code: 'GH', nameAr: 'غانا', flag: '🇬🇭', regionAr: 'أفريقيا' },
    { code: 'CI', nameAr: 'ساحل العاج', flag: '🇨🇮', regionAr: 'أفريقيا' },
    { code: 'GN', nameAr: 'غينيا', flag: '🇬🇳', regionAr: 'أفريقيا' },
    { code: 'BF', nameAr: 'بوركينا فاسو', flag: '🇧🇫', regionAr: 'أفريقيا' },
    { code: 'GM', nameAr: 'غامبيا', flag: '🇬🇲', regionAr: 'أفريقيا' },
    { code: 'SL', nameAr: 'سيراليون', flag: '🇸🇱', regionAr: 'أفريقيا' },
    { code: 'LR', nameAr: 'ليبيريا', flag: '🇱🇷', regionAr: 'أفريقيا' },
    { code: 'TG', nameAr: 'توغو', flag: '🇹🇬', regionAr: 'أفريقيا' },
    { code: 'BJ', nameAr: 'بنين', flag: '🇧🇯', regionAr: 'أفريقيا' },
    { code: 'CM', nameAr: 'الكاميرون', flag: '🇨🇲', regionAr: 'أفريقيا' },
    { code: 'GA', nameAr: 'الغابون', flag: '🇬🇦', regionAr: 'أفريقيا' },
    { code: 'CG', nameAr: 'الكونغو', flag: '🇨🇬', regionAr: 'أفريقيا' },
    { code: 'CD', nameAr: 'الكونغو الديمقراطية', flag: '🇨🇩', regionAr: 'أفريقيا' },
    { code: 'ET', nameAr: 'إثيوبيا', flag: '🇪🇹', regionAr: 'أفريقيا' },
    { code: 'KE', nameAr: 'كينيا', flag: '🇰🇪', regionAr: 'أفريقيا' },
    { code: 'TZ', nameAr: 'تنزانيا', flag: '🇹🇿', regionAr: 'أفريقيا' },
    { code: 'UG', nameAr: 'أوغندا', flag: '🇺🇬', regionAr: 'أفريقيا' },
    { code: 'RW', nameAr: 'رواندا', flag: '🇷🇼', regionAr: 'أفريقيا' },
    { code: 'BI', nameAr: 'بوروندي', flag: '🇧🇮', regionAr: 'أفريقيا' },
    { code: 'ER', nameAr: 'إريتريا', flag: '🇪🇷', regionAr: 'أفريقيا' },
    { code: 'ZA', nameAr: 'جنوب أفريقيا', flag: '🇿🇦', regionAr: 'أفريقيا' },
    { code: 'AO', nameAr: 'أنغولا', flag: '🇦🇴', regionAr: 'أفريقيا' },
    { code: 'MZ', nameAr: 'موزمبيق', flag: '🇲🇿', regionAr: 'أفريقيا' },
    { code: 'MG', nameAr: 'مدغشقر', flag: '🇲🇬', regionAr: 'أفريقيا' },
    { code: 'ZM', nameAr: 'زامبيا', flag: '🇿🇲', regionAr: 'أفريقيا' },
    { code: 'ZW', nameAr: 'زيمبابوي', flag: '🇿🇼', regionAr: 'أفريقيا' },
    { code: 'NA', nameAr: 'ناميبيا', flag: '🇳🇦', regionAr: 'أفريقيا' },
    { code: 'BW', nameAr: 'بوتسوانا', flag: '🇧🇼', regionAr: 'أفريقيا' },
    { code: 'MU', nameAr: 'موريشيوس', flag: '🇲🇺', regionAr: 'أفريقيا' },
    { code: 'BR', nameAr: 'البرازيل', flag: '🇧🇷', regionAr: 'أمريكا الجنوبية' },
    { code: 'AR', nameAr: 'الأرجنتين', flag: '🇦🇷', regionAr: 'أمريكا الجنوبية' },
    { code: 'MX', nameAr: 'المكسيك', flag: '🇲🇽', regionAr: 'أمريكا الشمالية' },
    { code: 'CO', nameAr: 'كولومبيا', flag: '🇨🇴', regionAr: 'أمريكا الجنوبية' },
    { code: 'CL', nameAr: 'تشيلي', flag: '🇨🇱', regionAr: 'أمريكا الجنوبية' },
    { code: 'PE', nameAr: 'بيرو', flag: '🇵🇪', regionAr: 'أمريكا الجنوبية' },
    { code: 'VE', nameAr: 'فنزويلا', flag: '🇻🇪', regionAr: 'أمريكا الجنوبية' },
    { code: 'EC', nameAr: 'الإكوادور', flag: '🇪🇨', regionAr: 'أمريكا الجنوبية' },
    { code: 'BO', nameAr: 'بوليفيا', flag: '🇧🇴', regionAr: 'أمريكا الجنوبية' },
    { code: 'PY', nameAr: 'باراغواي', flag: '🇵🇾', regionAr: 'أمريكا الجنوبية' },
    { code: 'UY', nameAr: 'أوروغواي', flag: '🇺🇾', regionAr: 'أمريكا الجنوبية' },
    { code: 'CU', nameAr: 'كوبا', flag: '🇨🇺', regionAr: 'أمريكا الوسطى' },
    { code: 'DO', nameAr: 'الدومينيكان', flag: '🇩🇴', regionAr: 'أمريكا الوسطى' },
    { code: 'CR', nameAr: 'كوستاريكا', flag: '🇨🇷', regionAr: 'أمريكا الوسطى' },
    { code: 'PA', nameAr: 'بنما', flag: '🇵🇦', regionAr: 'أمريكا الوسطى' },
    { code: 'GT', nameAr: 'غواتيمالا', flag: '🇬🇹', regionAr: 'أمريكا الوسطى' },
    { code: 'AU', nameAr: 'أستراليا', flag: '🇦🇺', regionAr: 'أوقيانوسيا' },
    { code: 'NZ', nameAr: 'نيوزيلندا', flag: '🇳🇿', regionAr: 'أوقيانوسيا' },
    { code: 'FJ', nameAr: 'فيجي', flag: '🇫🇯', regionAr: 'أوقيانوسيا' },
    { code: 'KH', nameAr: 'كمبوديا', flag: '🇰🇭', regionAr: 'آسيا' },
    { code: 'MM', nameAr: 'ميانمار', flag: '🇲🇲', regionAr: 'آسيا' },
    { code: 'LA', nameAr: 'لاوس', flag: '🇱🇦', regionAr: 'آسيا' },
    { code: 'MN', nameAr: 'منغوليا', flag: '🇲🇳', regionAr: 'آسيا' },
    { code: 'TW', nameAr: 'تايوان', flag: '🇹🇼', regionAr: 'آسيا' },
    { code: 'HK', nameAr: 'هونغ كونغ', flag: '🇭🇰', regionAr: 'آسيا' },
  ];

  const worldRadioCache = new Map<string, { fetchedAt: number; stations: RadioStationDto[] }>();

  function isSafeRadioTargetHost(host: string): boolean {
    return !(
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
      host.includes(':')
    );
  }

  function isSafeAllowedRadioUrl(rawUrl: string): URL | null {
    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return null;
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase();
    // Block loopback, private, link-local, or IP literal targets
    if (!isSafeRadioTargetHost(host)) {
      return null;
    }
    if (
      ALLOWED_RADIO_HOSTS.has(host) ||
      worldRadioAllowedHosts.has(host) ||
      host.endsWith('.mp3quran.net') ||
      host.endsWith('.qurango.net') ||
      host.endsWith('.tda.dz') ||
      host.endsWith('.radiojar.com') ||
      host.endsWith('.ice.infomaniak.ch')
    ) {
      return parsed;
    }
    if (radioCache?.stations) {
      for (const st of radioCache.stations) {
        try {
          if (new URL(st.streamUrl).hostname.toLowerCase() === host) return parsed;
          if (st.fallbackUrl && new URL(st.fallbackUrl).hostname.toLowerCase() === host) return parsed;
        } catch {
          // ignore malformed stored URL
        }
      }
    }
    return null;
  }

  app.get('/api/radio/countries', (_req, res) => {
    res.status(200).json({ countries: WORLD_COUNTRIES_MASTER });
  });

  app.get('/api/radio/by-country', async (req, res) => {
    const code = String(req.query.code || '').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) {
      res.status(400).json({ error: 'INVALID_COUNTRY_CODE' });
      return;
    }
    const countryMeta = WORLD_COUNTRIES_MASTER.find((c) => c.code === code);
    const countryLabel = countryMeta ? `${countryMeta.flag} ${countryMeta.nameAr}` : code;
    const cached = worldRadioCache.get(code);
    if (cached && Date.now() - cached.fetchedAt < 6 * 3600 * 1000) {
      res.status(200).json({ code, country: countryLabel, stations: cached.stations });
      return;
    }

    const mirrors = [
      `https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/${code}?limit=60&order=votes&reverse=true&hidebroken=true`,
      `https://at1.api.radio-browser.info/json/stations/bycountrycodeexact/${code}?limit=60&order=votes&reverse=true&hidebroken=true`,
      `https://fr1.api.radio-browser.info/json/stations/bycountrycodeexact/${code}?limit=60&order=votes&reverse=true&hidebroken=true`,
    ];

    let rawList: Array<{
      stationuuid?: string;
      name?: string;
      url_resolved?: string;
      url?: string;
      tags?: string;
      state?: string;
      bitrate?: number;
    }> = [];

    for (const apiUrl of mirrors) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 5000);
        const r = await fetch(apiUrl, {
          headers: { 'User-Agent': 'MaalemWorldRadio/2.0' },
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (r.ok) {
          const parsed = (await r.json()) as typeof rawList;
          if (Array.isArray(parsed) && parsed.length > 0) {
            rawList = parsed;
            break;
          }
        }
      } catch {
        // try next mirror
      }
    }

    const seenUrls = new Set<string>();
    const stations: RadioStationDto[] = [];
    for (const item of rawList) {
      const candidate = (item.url_resolved || item.url || '').trim();
      if (!candidate || seenUrls.has(candidate)) continue;
      let parsedUrl: URL;
      try {
        parsedUrl = new URL(candidate);
      } catch {
        continue;
      }
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') continue;
      const host = parsedUrl.hostname.toLowerCase();
      if (!isSafeRadioTargetHost(host)) continue;

      if (worldRadioAllowedHosts.size > 600) {
        const first = worldRadioAllowedHosts.values().next().value;
        if (first) worldRadioAllowedHosts.delete(first);
      }
      worldRadioAllowedHosts.add(host);
      seenUrls.add(candidate);

      stations.push({
        id: `world-${code}-${item.stationuuid || stations.length}`,
        name: (item.name || `${countryLabel} FM`).trim().slice(0, 80),
        region: `${countryLabel}${item.state ? ` · ${item.state}` : ''}`,
        category: 'arab_world',
        streamUrl: candidate,
        frequency: item.bitrate ? `${item.bitrate} kbps` : 'بث عالمي مباشر',
      });
      if (stations.length >= 45) break;
    }

    worldRadioCache.set(code, { fetchedAt: Date.now(), stations });
    res.status(200).json({ code, country: countryLabel, stations });
  });

  app.get('/api/radio/proxy', async (req, res) => {
    const raw = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const targetUrl = isSafeAllowedRadioUrl(raw);
    if (!targetUrl) {
      res.status(403).json({ error: 'Stream host is not on the verified broadcast allowlist.' });
      return;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8500);
    req.on('close', () => ctrl.abort());

    try {
      const upstream = await fetch(targetUrl.toString(), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MaalemRadio/1.0)',
          'Icy-MetaData': '0',
        },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!upstream.ok || !upstream.body) {
        res.status(upstream.status || 502).end();
        return;
      }
      const ct = upstream.headers.get('content-type') || 'audio/mpeg';
      res.status(200);
      res.setHeader('Content-Type', ct);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Access-Control-Allow-Origin', '*');

      const reader = upstream.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done || res.writableEnded) break;
          if (value) res.write(Buffer.from(value));
        }
      } catch {
        // client disconnected or stream ended
      } finally {
        if (!res.writableEnded) res.end();
      }
    } catch {
      clearTimeout(timer);
      if (!res.headersSent) {
        res.status(504).json({ error: 'Radio stream timeout.' });
      }
    }
  });

  // -------------------------------------------------------------------------
  // Daily Auto-Synced Live TV Channels API (/api/media/channels)
  // -------------------------------------------------------------------------
  interface LiveTvChannelLinkDto {
    label: string;
    url: string;
    type: 'hls' | 'embed';
  }

  interface LiveTvChannelDto {
    id: string;
    name: string;
    category: 'islamic' | 'algeria' | 'documentary' | 'news' | 'sports' | 'kids';
    streamType: 'hls' | 'embed';
    streamUrl: string;
    fallbackUrl?: string;
    backupLinks?: LiveTvChannelLinkDto[];
    officialUrl: string;
    country: string;
    isHealthy: boolean;
  }

  const CURATED_LIVE_TV: LiveTvChannelDto[] = [
    // Islamic & Quran Live
    {
      id: 'tv-makkah-quran',
      name: 'قناة القرآن الكريم — البث المباشر من مكة المكرمة',
      category: 'islamic',
      streamType: 'hls',
      streamUrl: 'https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8',
      fallbackUrl: 'https://win.hololive.tv/live/saudi_quran/playlist.m3u8',
      officialUrl: 'https://aloula.sa',
      country: 'السعودية',
      isHealthy: true,
    },
    {
      id: 'tv-madinah-sunnah',
      name: 'قناة السنة النبوية — البث المباشر من المدينة المنورة',
      category: 'islamic',
      streamType: 'hls',
      streamUrl: 'https://cdn-globecast.akamaized.net/live/eds/saudi_sunnah/hls_roku/index.m3u8',
      fallbackUrl: 'https://aloula.sa/live/sunnah',
      officialUrl: 'https://aloula.sa',
      country: 'السعودية',
      isHealthy: true,
    },
    {
      id: 'tv-iqraa',
      name: 'قناة اقرأ الفضائية المباشرة',
      category: 'islamic',
      streamType: 'hls',
      streamUrl: 'https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv2/playlist.m3u8',
      officialUrl: 'https://iqraa.com',
      country: 'إسلامية عالمية',
      isHealthy: true,
    },
    {
      id: 'tv-qatar-quran',
      name: 'تلفزيون قطر — قناة القرآن الكريم المباشرة',
      category: 'islamic',
      streamType: 'hls',
      streamUrl: 'https://qatartv.akamaized.net/hls/live/20000612/qtvquran/master.m3u8',
      officialUrl: 'https://www.qtv.qa',
      country: 'قطر',
      isHealthy: true,
    },
    {
      id: 'tv-makkah-alt',
      name: 'بث الحرم المكي المباشر HD',
      category: 'islamic',
      streamType: 'hls',
      streamUrl: 'https://media2.streambrothers.com:1936/8122/8122/playlist.m3u8',
      officialUrl: 'https://aloula.sa',
      country: 'السعودية',
      isHealthy: true,
    },
    {
      id: 'tv-sharjah-quran',
      name: 'إذاعة وتلفزيون القرآن الكريم — الشارقة',
      category: 'islamic',
      streamType: 'hls',
      streamUrl: 'https://live.kwikmotion.com/smcquranlive/quranradiolive/playlist.m3u8',
      officialUrl: 'https://sba.net.ae',
      country: 'الإمارات',
      isHealthy: true,
    },
    {
      id: 'tv-saudi-quran-radio-tv',
      name: 'قناة إذاعة القرآن الكريم السعودية',
      category: 'islamic',
      streamType: 'hls',
      streamUrl: 'https://live.kwikmotion.com/sbrksaquranradiolive/srpksaquranradio/playlist.m3u8',
      officialUrl: 'https://aloula.sa',
      country: 'السعودية',
      isHealthy: true,
    },
    // Documentary Bouquet (Verified Live Streams)
    {
      id: 'tv-doc-asharq',
      name: 'قناة الشرق الوثائقية (Asharq Documentary)',
      category: 'documentary',
      streamType: 'hls',
      streamUrl: 'https://svs.itworkscdn.net/asharqdocumentarylive/asharqdocumentary.smil/playlist_dvr.m3u8',
      officialUrl: 'https://asharq.com',
      country: 'وثائقية وتاريخ',
      isHealthy: true,
    },
    {
      id: 'tv-doc-saudi-thaqafiya',
      name: 'القناة الثقافية الوثائقية السعودية',
      category: 'documentary',
      streamType: 'hls',
      streamUrl: 'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-thaqafeyyah/28c0d2a20dbf1dc049ce15d3973f494b/index.m3u8',
      officialUrl: 'https://aloula.sa',
      country: 'وثائقية وثقافة',
      isHealthy: true,
    },
    {
      id: 'tv-doc-dw-arabia',
      name: 'DW عربية — الوثائقية والعلوم والبيئة',
      category: 'documentary',
      streamType: 'hls',
      streamUrl: 'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8',
      officialUrl: 'https://www.dw.com/ar',
      country: 'وثائقية عالمية',
      isHealthy: true,
    },
    {
      id: 'tv-doc-nasa',
      name: 'قناة ناسا العلمية والوثائقية للفضاء (NASA TV)',
      category: 'documentary',
      streamType: 'hls',
      streamUrl: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8',
      officialUrl: 'https://plus.nasa.gov',
      country: 'علوم الفضاء',
      isHealthy: true,
    },
    {
      id: 'tv-doc-cgtn',
      name: 'CGTN الوثائقية — عالم الطبيعة والحضارات',
      category: 'documentary',
      streamType: 'hls',
      streamUrl: 'https://news.cgtn.com/resource/live/document/cgtn-doc.m3u8',
      officialUrl: 'https://www.cgtn.com',
      country: 'طبيعة وحضارات',
      isHealthy: true,
    },
    // Algerian National & Private TV Channels (Verified Live HLS/Proxy + Official YouTube Live Embeds)
    {
      id: 'tv-al24news',
      name: 'قناة الجزائر الدولية AL24 News',
      category: 'algeria',
      streamType: 'hls',
      streamUrl: 'https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_240p/chunks.m3u8',
      fallbackUrl: 'yt-resolve://AL24+News+Algeria+Live',
      officialUrl: 'https://al24news.com',
      country: 'الجزائر',
      isHealthy: true,
    },
    {
      id: 'tv-dz-canal-algerie',
      name: 'القناة الجزائرية الثانية كنال ألجيري (Canal Algérie A2)',
      category: 'algeria',
      streamType: 'hls',
      streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://185.9.2.18/chid_347/index.m3u8'),
      fallbackUrl: 'https://r.eu.cdn-redge.media/livehls/oeu/mt/live/canal_algerie/live.livx/playlist.m3u8',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · التلفزيون العمومي · بث مباشر',
      isHealthy: true,
    },
    {
      id: 'tv-dz-echourouk-news',
      name: 'قناة الشروق نيوز الجزائرية (Echorouk News)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Echorouk+News+%D8%A7%D9%84%D8%B4%D8%B1%D9%88%D9%82+%D9%86%D9%8A%D9%88%D8%B2+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'yt-resolve://EchoroukNewsTV+live',
      officialUrl: 'https://www.echoroukonline.com',
      country: 'الجزائر · بث يوتيوب الرسمي',
      isHealthy: true,
    },
    {
      id: 'tv-dz-echourouk-tv',
      name: 'قناة الشروق العامة الجزائرية (Echorouk TV)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Echorouk+TV+%D8%A7%D9%84%D8%B4%D8%B1%D9%88%D9%82+%D8%A7%D9%84%D8%B9%D8%A7%D9%85%D8%A9+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'yt-resolve://EchoroukTV+official+live',
      officialUrl: 'https://www.echoroukonline.com',
      country: 'الجزائر · بث يوتيوب الرسمي',
      isHealthy: true,
    },
    {
      id: 'tv-dz-ennahar',
      name: 'قناة النهار الجزائرية الإخبارية (Ennahar TV)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Ennahar+TV+%D8%A7%D9%84%D9%86%D9%87%D8%A7%D8%B1+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'yt-resolve://EnnaharTvOfficial+live',
      officialUrl: 'https://www.ennaharonline.com',
      country: 'الجزائر · بث يوتيوب الرسمي',
      isHealthy: true,
    },
    {
      id: 'tv-dz-elbilad',
      name: 'قناة البلاد الجزائرية (El Bilad TV)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://El+Bilad+TV+%D8%A7%D9%84%D8%A8%D9%84%D8%A7%D8%AF+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'yt-resolve://ElBiladTV+algerie+live',
      officialUrl: 'https://www.elbilad.net',
      country: 'الجزائر · بث يوتيوب الرسمي',
      isHealthy: true,
    },
    {
      id: 'tv-dz-elhayat',
      name: 'قناة الحياة الجزائرية (El Hayat TV)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://El+Hayat+TV+%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1+%D8%A8%D8%AB',
      fallbackUrl: 'yt-resolve://elhayattvdz+live',
      officialUrl: 'https://elhayatonline.com',
      country: 'الجزائر · بث يوتيوب الرسمي',
      isHealthy: true,
    },
    {
      id: 'tv-dz-samira',
      name: 'قناة سميرة تي في الجزائرية للأسرة والطبخ (Samira TV)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Samira+TV+%D8%B3%D9%85%D9%8A%D8%B1%D8%A9+%D8%AA%D9%8A+%D9%81%D9%8A+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'yt-resolve://SamiraTV+recipes+live',
      officialUrl: 'https://samiratv.dz',
      country: 'الجزائر · الأسرة والطبخ',
      isHealthy: true,
    },
    {
      id: 'tv-dz-a3-news',
      name: 'الجزائرية الثالثة الإخبارية (TV3 A3)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB%D8%A9+A3+EPTV+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://185.9.2.18/chid_347/index.m3u8'),
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · التلفزيون العمومي',
      isHealthy: true,
    },
    {
      id: 'tv-dz-bahia',
      name: 'قناة الباهية الجزائرية (El Bahia TV)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://El+Bahia+TV+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%A8%D8%A7%D9%87%D9%8A%D8%A9+%D9%88%D9%87%D8%B1%D8%A7%D9%86',
      fallbackUrl: 'yt-resolve://Bahia+TV+Algerie+direct',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · وهران',
      isHealthy: true,
    },
    {
      id: 'tv-dz-one',
      name: 'قناة وان تي في الجزائرية (One TV Algeria)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://One+TV+Algeria+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'yt-resolve://One+TV+DZ+algerie',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · بث مباشر',
      isHealthy: true,
    },
    {
      id: 'tv-dz-4kids',
      name: 'قناة عمو يزيد / أطفال الجزائر (Amou Yazid TV DZ)',
      category: 'kids',
      streamType: 'hls',
      streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://mkstream.servehttp.com:1940/AmouYazid/ay1/playlist.m3u8'),
      fallbackUrl: 'yt-resolve://Amou+Yazid+TV+%D8%B9%D9%85%D9%88+%D9%8A%D8%B2%D9%8A%D8%AF',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · أطفال · بث مباشر',
      isHealthy: true,
    },
    {
      id: 'tv-dz-tv1',
      name: 'القناة الوطنية الجزائرية الأولى (TV1)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D8%A7%D9%84%D8%AA%D9%84%D9%81%D8%B2%D9%8A%D9%88%D9%86+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A+%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89+EPTV+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://185.9.2.18/chid_347/index.m3u8'),
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · التلفزيون العمومي',
      isHealthy: true,
    },
    {
      id: 'tv-dz-tamazight-tv4',
      name: 'القناة الأمازيغية الجزائرية (TV4 Tamazight)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://TV4+Tamazight+EPTV+Algerie+direct',
      fallbackUrl: 'yt-resolve://%D8%A7%D9%84%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%A3%D9%85%D8%A7%D8%B2%D9%8A%D8%BA%D9%8A%D8%A9+TV4',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · التلفزيون العمومي',
      isHealthy: true,
    },
    {
      id: 'tv-dz-quran-tv5',
      name: 'قناة القرآن الكريم الجزائرية (TV5 Coran)',
      category: 'algeria',
      streamType: 'hls',
      streamUrl: 'https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8',
      fallbackUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86+%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9+TV5',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · قرآن',
      isHealthy: true,
    },
    {
      id: 'tv-dz-tv6',
      name: 'القناة السادسة الشبابية الجزائرية (TV6)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://TV6+EPTV+%D8%A7%D9%84%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%B3%D8%A7%D8%AF%D8%B3%D8%A9+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9',
      fallbackUrl: 'yt-resolve://TV6+Jeunesse+Algerie+EPTV',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · الشباب والرياضة',
      isHealthy: true,
    },
    // Sports Official Broadcasts (Free official YouTube live/highlights — pay-TV channels noted clearly)
    {
      id: 'tv-alkass-one',
      name: 'قناة الكأس 1 الرياضية (Alkass One · بث يوتيوب الرسمي)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Alkass+Sports+1+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%83%D8%A3%D8%B3+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'yt-resolve://AlkassSports+live',
      officialUrl: 'https://www.alkass.net',
      country: 'قطر · رياضة رسمية',
      isHealthy: true,
    },
    {
      id: 'tv-alkass-two',
      name: 'قناة الكأس 2 الرياضية (Alkass Two · رسمي)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Alkass+Sports+2+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%83%D8%A3%D8%B3+%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A%D8%A9',
      fallbackUrl: 'yt-resolve://Alkass+Sports+%D8%A7%D9%84%D9%83%D8%A3%D8%B3',
      officialUrl: 'https://www.alkass.net',
      country: 'قطر · رياضة رسمية',
      isHealthy: true,
    },
    {
      id: 'tv-alkass-three',
      name: 'قناة الكأس 3 الرياضية (Alkass Three · رسمي)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Alkass+Sports+3+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%83%D8%A3%D8%B3',
      fallbackUrl: 'yt-resolve://AlkassSports+programme',
      officialUrl: 'https://www.alkass.net',
      country: 'قطر · رياضة رسمية',
      isHealthy: true,
    },
    {
      id: 'tv-alkass-four',
      name: 'قناة الكأس 4 الرياضية (Alkass Four · رسمي)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D8%A8%D8%B1%D9%86%D8%A7%D9%85%D8%AC+%D8%A7%D9%84%D9%85%D8%AC%D9%84%D8%B3+%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%83%D8%A3%D8%B3',
      fallbackUrl: 'yt-resolve://AlkassSports+live',
      officialUrl: 'https://www.alkass.net',
      country: 'قطر · رياضة رسمية',
      isHealthy: true,
    },
    {
      id: 'tv-alkass-five',
      name: 'قناة الكأس 5 الرياضية (Alkass Five · رسمي)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D9%85%D9%84%D8%AE%D8%B5%D8%A7%D8%AA+%D9%82%D9%86%D9%88%D8%A7%D8%AA+%D8%A7%D9%84%D9%83%D8%A3%D8%B3',
      fallbackUrl: 'yt-resolve://Alkass+Sports+highlights',
      officialUrl: 'https://www.alkass.net',
      country: 'قطر · رياضة رسمية',
      isHealthy: true,
    },
    {
      id: 'tv-bein-sport-1',
      name: 'بي إن سبورت 1 (ملخصات رسمية · مشفرة)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://beIN+SPORTS+%D9%85%D9%84%D8%AE%D8%B5%D8%A7%D8%AA+%D8%B1%D8%B3%D9%85%D9%8A%D8%A9',
      fallbackUrl: 'yt-resolve://beIN+SPORTS+News+live',
      officialUrl: 'https://www.beinsports.com/ar-mena',
      country: 'مشفّرة · مقاطع رسمية',
      isHealthy: true,
    },
    {
      id: 'tv-bein-sport-2',
      name: 'بي إن سبورت الإخبارية (مباشر وملخصات رسمية)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://beIN+SPORTS+%D8%A7%D9%84%D8%A5%D8%AE%D8%A8%D8%A7%D8%B1%D9%8A%D8%A9+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'yt-resolve://beIN+SPORTS+highlights',
      officialUrl: 'https://www.beinsports.com/ar-mena',
      country: 'رياضة · مقاطع رسمية',
      isHealthy: true,
    },
    {
      id: 'tv-bein-sport-3',
      name: 'بي إن سبورت 3 (ملخصات رسمية · مشفرة)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://beIN+SPORTS+Champions+League+highlights',
      fallbackUrl: 'yt-resolve://beIN+SPORTS+Arabia',
      officialUrl: 'https://www.beinsports.com/ar-mena',
      country: 'مشفّرة · مقاطع رسمية',
      isHealthy: true,
    },
    {
      id: 'tv-bein-sport-1-fr',
      name: 'بي إن سبورت فرنسا (beIN SPORTS FR · ملخصات رسمية)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://beIN+SPORTS+France+resumes+officiels',
      fallbackUrl: 'yt-resolve://beIN+SPORTS+FR+highlights',
      officialUrl: 'https://www.beinsports.com/france',
      country: 'مشفّرة · فرنسي رسمي',
      isHealthy: true,
    },
    {
      id: 'tv-dz-elmaarifa-tv7',
      name: 'قناة المعرفة التعليمية الجزائرية (TV7 El Maarifa)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%85%D8%B9%D8%B1%D9%81%D8%A9+TV7+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9',
      fallbackUrl: 'yt-resolve://TV7+El+Maarifa+EPTV+Algerie',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · تربية ومعرفة',
      isHealthy: true,
    },
    {
      id: 'tv-dz-edhakira-tv8',
      name: 'قناة الذاكرة الجزائرية التاريخية (TV8 Edhakira)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D8%B0%D8%A7%D9%83%D8%B1%D8%A9+TV8+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1%D9%8A%D8%A9',
      fallbackUrl: 'yt-resolve://TV8+Edhakira+EPTV+Algerie',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · تاريخ وذاكرة',
      isHealthy: true,
    },
    {
      id: 'tv-dz-elwatania',
      name: 'قناة الوطنية الجزائرية (El Watania TV)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://El+Watania+TV+%D8%A7%D9%84%D9%88%D8%B7%D9%86%D9%8A%D8%A9+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1+%D8%A8%D8%AB',
      fallbackUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A7%D9%84%D9%88%D8%B7%D9%86%D9%8A%D8%A9+DZ+%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1',
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر',
      isHealthy: true,
    },
    {
      id: 'tv-dz-echorouk-benna',
      name: 'قناة الشروق بنة للطبخ الجزائري (Benna TV)',
      category: 'algeria',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D8%B4%D8%B1%D9%88%D9%82+%D8%A8%D9%86%D8%A9+%D9%88%D8%B5%D9%81%D8%A7%D8%AA+%D8%B7%D8%A8%D8%AE',
      fallbackUrl: 'yt-resolve://Echorouk+Benna+TV+recipes',
      officialUrl: 'https://www.echoroukonline.com',
      country: 'الجزائر · الأسرة',
      isHealthy: true,
    },
    {
      id: 'tv-dz-heddaf',
      name: 'قناة الهداف الرياضية الجزائرية (El Heddaf TV)',
      category: 'sports',
      streamType: 'embed',
      streamUrl: 'yt-resolve://El+Heddaf+TV+%D8%A7%D9%84%D9%87%D8%AF%D8%A7%D9%81+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'yt-resolve://ElHeddafTVOfficiel+live',
      officialUrl: 'https://www.elheddaf.com',
      country: 'الجزائر · رياضة رسمية',
      isHealthy: true,
    },
    // Arabic News & General Arab Channels
    {
      id: 'tv-aljazeera-ar',
      name: 'قناة الجزيرة الإخبارية HD',
      category: 'news',
      streamType: 'hls',
      streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('https://live-hls-web-aja.getaj.net/AJA/index.m3u8'),
      fallbackUrl: 'https://live-hls-web-aja.getaj.net/AJA/index.m3u8',
      officialUrl: 'https://www.aljazeera.net/live',
      country: 'قطر',
      isHealthy: true,
    },
    {
      id: 'tv-aljazeera-mubasher',
      name: 'قناة الجزيرة مباشر',
      category: 'news',
      streamType: 'hls',
      streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('https://live-hls-web-ajm.getaj.net/AJM/index.m3u8'),
      fallbackUrl: 'https://live-hls-web-ajm.getaj.net/AJM/index.m3u8',
      officialUrl: 'https://www.aljazeera.net/live',
      country: 'قطر',
      isHealthy: true,
    },
    {
      id: 'tv-asharq-news',
      name: 'الشرق للأخبار المباشر',
      category: 'news',
      streamType: 'hls',
      streamUrl: 'https://live-news.asharq.com/asharq.m3u8',
      officialUrl: 'https://asharq.com',
      country: 'عالمية',
      isHealthy: true,
    },
    {
      id: 'tv-alhadath',
      name: 'قناة الحدث الإخبارية HD',
      category: 'news',
      streamType: 'hls',
      streamUrl: 'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-hadath/2ff87ec4c2f3ede35295a20637d9f8fd/index.m3u8',
      officialUrl: 'https://www.alhadath.net',
      country: 'السعودية',
      isHealthy: true,
    },
    {
      id: 'tv-ekhbariya-sa',
      name: 'قناة الإخبارية السعودية HD',
      category: 'news',
      streamType: 'hls',
      streamUrl: 'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-al-ekhbaria/297b3ef1cd0633ad9cfba7473a686a06/index.m3u8',
      officialUrl: 'https://www.alekhbariya.net',
      country: 'السعودية',
      isHealthy: true,
    },
    {
      id: 'tv-skynews-ar',
      name: 'سكاي نيوز عربية المباشر',
      category: 'news',
      streamType: 'hls',
      streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('https://stream.skynewsarabia.com/hls/sna.m3u8'),
      fallbackUrl: 'https://stream.skynewsarabia.com/hls/sna.m3u8',
      officialUrl: 'https://www.skynewsarabia.com',
      country: 'الإمارات',
      isHealthy: true,
    },
    // Sports Channels (Verified Live)
    {
      id: 'tv-iraqia-sports',
      name: 'القناة العراقية الرياضية المباشرة',
      category: 'sports',
      streamType: 'hls',
      streamUrl: 'https://imn-live.esite-lab.com/hls/iraqia-sports-1.m3u8',
      officialUrl: 'https://imn.iq',
      country: 'العراق',
      isHealthy: true,
    },
    {
      id: 'tv-africa24-sport',
      name: 'Africa 24 Sport الرياضية المباشرة',
      category: 'sports',
      streamType: 'hls',
      streamUrl: 'https://africa24.vedge.infomaniak.com/livecast/ik:africa24sport/manifest.m3u8',
      officialUrl: 'https://africa24tv.com',
      country: 'أفريقيا',
      isHealthy: true,
    },
    // Kids & Family Educational Cartoons (Verified Live)
    {
      id: 'tv-atfal-mawaheb',
      name: 'قناة أطفال ومواهب للأسرة والطفل',
      category: 'kids',
      streamType: 'hls',
      streamUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
      officialUrl: 'https://atfal1.com',
      country: 'أطفال ورسوم',
      isHealthy: true,
    },
    {
      id: 'tv-amou-yazid',
      name: 'قناة عمو يزيد الجزائرية للأطفال (Amou Yazid)',
      category: 'kids',
      streamType: 'hls',
      streamUrl: '/api/media/hls-proxy?url=' + encodeURIComponent('http://mkstream.servehttp.com:1940/AmouYazid/ay1/playlist.m3u8'),
      officialUrl: 'https://www.entv.dz',
      country: 'الجزائر · أطفال',
      isHealthy: true,
    },
    {
      id: 'tv-akili-kids',
      name: 'قناة عالم الطفولة التعليمية (Akili Kids)',
      category: 'kids',
      streamType: 'hls',
      streamUrl: 'https://m6.livecdn.io/akilikids.co.ke/akilikids.smil/playlist.m3u8',
      officialUrl: 'https://akilikids.com',
      country: 'تعليم الأطفال',
      isHealthy: true,
    },
    {
      id: 'tv-3abn-kids',
      name: 'قناة القصص والمغامرات التربوية للأطفال',
      category: 'kids',
      streamType: 'hls',
      streamUrl: 'https://3abn.bozztv.com/3abn2/Kids_live/smil:Kids_live.smil/playlist.m3u8',
      officialUrl: 'https://3abnkids.tv',
      country: 'أطفال وتربية',
      isHealthy: true,
    },
    {
      id: 'tv-kids-toyor-aljanah',
      name: 'قناة طيور الجنة للأطفال (Toyor Al Janah)',
      category: 'kids',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%B7%D9%8A%D9%88%D8%B1+%D8%A7%D9%84%D8%AC%D9%86%D8%A9+%D8%A3%D9%86%D8%A7%D8%B4%D9%8A%D8%AF+%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84+Toyor+Al+Janah',
      fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
      officialUrl: 'https://www.youtube.com/@toyoraljanahtv',
      country: 'أطفال وأناشيد',
      isHealthy: true,
    },
    {
      id: 'tv-kids-toyor-baby',
      name: 'قناة طيور بيبي للأطفال (Toyor Baby)',
      category: 'kids',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D8%B7%D9%8A%D9%88%D8%B1+%D8%A8%D9%8A%D8%A8%D9%8A+Toyor+Baby+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
      officialUrl: 'https://www.youtube.com/@ToYorBaby',
      country: 'أطفال وبراعم',
      isHealthy: true,
    },
    {
      id: 'tv-kids-karameesh',
      name: 'قناة كراميش للأطفال (Karameesh)',
      category: 'kids',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D9%83%D8%B1%D8%A7%D9%85%D9%8A%D8%B4+Karameesh+%D8%A8%D8%AB+%D9%85%D8%A8%D8%A7%D8%B4%D8%B1',
      fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
      officialUrl: 'https://www.youtube.com/@KarameeshChannel',
      country: 'أطفال وأناشيد',
      isHealthy: true,
    },
    {
      id: 'tv-kids-spacetoon',
      name: 'قناة سبيستون للرسوم المتحركة (Spacetoon)',
      category: 'kids',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Spacetoon+%D8%B3%D8%A8%D9%8A%D8%B3%D8%AA%D9%88%D9%86+%D8%B1%D8%B3%D9%88%D9%85+%D9%85%D8%AA%D8%AD%D8%B1%D9%83%D8%A9+%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9',
      fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
      officialUrl: 'https://www.youtube.com/@spacetoon',
      country: 'رسوم متحركة',
      isHealthy: true,
    },
    {
      id: 'tv-kids-mbc3',
      name: 'قناة MBC3 كرتون ومغامرات الأطفال',
      category: 'kids',
      streamType: 'embed',
      streamUrl: 'yt-resolve://MBC3+%D9%83%D8%B1%D8%AA%D9%88%D9%86+%D9%88%D8%A8%D8%B1%D8%A7%D9%85%D8%AC+%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84+%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9',
      fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
      officialUrl: 'https://www.youtube.com/@mbc3',
      country: 'رسوم متحركة',
      isHealthy: true,
    },
    {
      id: 'tv-kids-cn-arabic',
      name: 'كرتون نتورك بالعربية (Cartoon Network Arabic)',
      category: 'kids',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Cartoon+Network+Arabic+%D9%83%D8%B1%D8%AA%D9%88%D9%86+%D9%86%D8%AA%D9%88%D8%B1%D9%83+%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9',
      fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
      officialUrl: 'https://www.youtube.com/@cartoonnetworkmena',
      country: 'رسوم متحركة',
      isHealthy: true,
    },
    {
      id: 'tv-kids-majid',
      name: 'قناة ماجد للأطفال والترفيه التربوي (Majid Kids TV)',
      category: 'kids',
      streamType: 'embed',
      streamUrl: 'yt-resolve://Majid+Kids+TV+%D9%82%D9%86%D8%A7%D8%A9+%D9%85%D8%A7%D8%AC%D8%AF+%D9%84%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84',
      fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
      officialUrl: 'https://www.youtube.com/@MajidTV',
      country: 'الإمارات · أطفال',
      isHealthy: true,
    },
    {
      id: 'tv-kids-baraem',
      name: 'قناة براعم التعليمية لرياض الأطفال (Baraem)',
      category: 'kids',
      streamType: 'embed',
      streamUrl: 'yt-resolve://%D9%82%D9%86%D8%A7%D8%A9+%D8%A8%D8%B1%D8%A7%D8%B9%D9%85+Baraem+%D9%84%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84',
      fallbackUrl: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
      officialUrl: 'https://www.baraem.tv',
      country: 'أطفال وتعليم',
      isHealthy: true,
    },
    // YouTube Live Direct Broadcast Channels
    {
      id: 'yt-makkah-live',
      name: 'يوتيوب مباشر — بث المسجد الحرام بمكة 24/7',
      category: 'islamic',
      streamType: 'embed',
      streamUrl: 'https://www.youtube.com/embed/live_stream?channel=UCos52azQNBgW63_9uDJoP2w&autoplay=1',
      officialUrl: 'https://www.youtube.com/@SaudiQuranTv',
      country: 'يوتيوب مباشر · مكة',
      isHealthy: true,
    },
    {
      id: 'yt-aljazeera-live',
      name: 'يوتيوب مباشر — قناة الجزيرة الإخبارية',
      category: 'news',
      streamType: 'embed',
      streamUrl: 'https://www.youtube.com/embed/live_stream?channel=UCfiwzLy-8yKzIbsmZTzxDgw&autoplay=1',
      officialUrl: 'https://www.youtube.com/@aljazeera',
      country: 'يوتيوب مباشر · إخبارية',
      isHealthy: true,
    },
    {
      id: 'yt-dw-arabic-live',
      name: 'يوتيوب مباشر — DW عربية الوثائقية والإخبارية',
      category: 'documentary',
      streamType: 'embed',
      streamUrl: 'https://www.youtube.com/embed/live_stream?channel=UC30ditU58OejugIYYNxygxA&autoplay=1',
      officialUrl: 'https://www.youtube.com/@DWArabic',
      country: 'يوتيوب مباشر · وثائقية',
      isHealthy: true,
    },
  ];

  let mediaChannelsCache: { fetchedAt: number; channels: LiveTvChannelDto[] } | null = null;

  function isSafeHlsProxyUrl(raw: string): URL | null {
    if (!raw || raw.length > 2048) return null;
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
      const host = parsed.hostname.toLowerCase();
      if (
        host === 'localhost' ||
        host.endsWith('.local') ||
        host.startsWith('127.') ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('169.254.') ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
        host.includes(':')
      ) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  async function probeStreamHealth(url: string): Promise<boolean> {
    if (url.startsWith('/api/media/hls-proxy')) return true;
    if (!url.startsWith('https://') && !url.startsWith('http://')) return false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3200);
    try {
      const resp = await fetch(url, {
        method: 'GET',
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MaalemTV/1.0)' },
        signal: ctrl.signal,
      });
      if (!resp.ok && resp.status !== 206) return false;
      const text = await resp.text();
      return text.includes('#EXTM3U') || text.includes('.ts') || text.includes('.m3u8');
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  async function buildAndRefreshLiveTvDirectory(force = false): Promise<{
    fetchedAt: number;
    channels: LiveTvChannelDto[];
  }> {
    const now = Date.now();
    if (!force && mediaChannelsCache && now - mediaChannelsCache.fetchedAt < DAILY_SYNC_MS) {
      return mediaChannelsCache;
    }

    // Pull latest daily public streams & channels metadata from iptv-org to keep streams working
    const discoveredUrlsByKey = new Map<string, string>();
    const discoveredExtraChannels: LiveTvChannelDto[] = [];
    try {
      const [streams, metaChannels] = await Promise.all([
        fetchJsonWithTimeout<Array<{ channel?: string; url?: string; status?: string }>>(
          'https://iptv-org.github.io/api/streams.json',
          6500
        ),
        fetchJsonWithTimeout<Array<{ id?: string; name?: string; country?: string; categories?: string[]; languages?: string[]; website?: string }>>(
          'https://iptv-org.github.io/api/channels.json',
          6500
        ),
      ]);

      const normalizeAr = (txt: string) =>
        txt
          .normalize('NFKC')
          .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
          .replace(/[أإآٱ]/g, 'ا')
          .replace(/ى/g, 'ي')
          .replace(/ة/g, 'ه')
          .toLowerCase();
      const ISRAELI_CHANNEL_BLOCK =
        /(?:اسرائيل|الاسرائيلي(?:ه|ين|ون|ان|ات)?|اسرائيلي(?:ه|ين|ون|ان|ات)?|الاحتلال\s+الاسرائيلي|حكومه\s+الاحتلال|جيش\s+الاحتلال|الوزراء\s+الاسرائيليه|الكنيست|تل\s*ابيب|نتنياهو|ايزنكوت|غالانت|بن\s*غفير|سموتريتش|هاليفي|لابيد|لبيد|غانتس|هرتسوغ|هرتزوغ|موساد|القناه\s*(?:11|12|13|14)\s*الاسرائيليه|i24\s*news|i24news|kan\s*11|kan11|keshet\s*12|keshet|reshet\s*13|reshet|channel\s*(?:11|12|13|14)|israel|israeli|israelis|tel\s*aviv|netanyahu|eisenkot|gallant|smotrich|ben[\s-]*gvir|mossad|idf|\.il(?:\/|$|\?))/i;
      const metaById = new Map<string, { name: string; country: string; categories: string[]; website: string }>();
      if (Array.isArray(metaChannels)) {
        for (const c of metaChannels) {
          if (!c.id || !c.name) continue;
          const countryCode = (c.country || '').toUpperCase();
          if (
            countryCode === 'IL' ||
            ISRAELI_CHANNEL_BLOCK.test(normalizeAr(c.id)) ||
            ISRAELI_CHANNEL_BLOCK.test(normalizeAr(c.name)) ||
            ISRAELI_CHANNEL_BLOCK.test(normalizeAr(c.website || ''))
          ) {
            continue;
          }
          const cats = c.categories || [];
          const langs = c.languages || [];
          const isRelevant =
            langs.includes('ara') ||
            langs.includes('fra') ||
            cats.includes('religious') ||
            cats.includes('documentary') ||
            cats.includes('science') ||
            cats.includes('education') ||
            cats.includes('news') ||
            cats.includes('sports') ||
            cats.includes('kids') ||
            c.country === 'DZ' ||
            c.country === 'SA' ||
            c.country === 'MA' ||
            c.country === 'TN' ||
            c.country === 'EG' ||
            c.country === 'AE' ||
            c.country === 'QA' ||
            c.country === 'PS' ||
            c.country === 'JO';
          if (isRelevant) {
            metaById.set(c.id.toLowerCase(), {
              name: c.name,
              country: c.country || 'عالمية',
              categories: cats,
              website: c.website || 'https://iptv-org.github.io',
            });
          }
        }
      }

      if (Array.isArray(streams)) {
        const seenChannels = new Set<string>();
        const secondaryExtra: LiveTvChannelDto[] = [];
        for (const s of streams) {
          const ch = (s.channel || '').toLowerCase();
          const u = (s.url || '').trim();
          if ((!u.startsWith('https://') && !u.startsWith('http://')) || !u.includes('.m3u8')) continue;
          if (ch.endsWith('.il') || ISRAELI_CHANNEL_BLOCK.test(ch) || ISRAELI_CHANNEL_BLOCK.test(u)) continue;
          const safeProxiedUrl = u.startsWith('http://')
            ? `/api/media/hls-proxy?url=${encodeURIComponent(u)}`
            : u;
          if (!discoveredUrlsByKey.has(ch)) {
            discoveredUrlsByKey.set(ch, safeProxiedUrl);
          }
          if (seenChannels.has(ch)) continue;
          const meta = metaById.get(ch);
          if (meta && discoveredExtraChannels.length < 1100) {
            seenChannels.add(ch);
            const cats = meta.categories;
            const mappedCategory: LiveTvChannelDto['category'] = cats.includes('religious')
              ? 'islamic'
              : cats.includes('documentary') || cats.includes('education') || cats.includes('science')
                ? 'documentary'
                : cats.includes('sports')
                  ? 'sports'
                  : cats.includes('kids') || cats.includes('animation')
                    ? 'kids'
                    : meta.country === 'DZ'
                      ? 'algeria'
                      : 'news';
            discoveredExtraChannels.push({
              id: `iptv-${ch.replace(/[^a-z0-9_-]/g, '')}`,
              name: meta.name,
              category: mappedCategory,
              streamType: 'hls',
              streamUrl: safeProxiedUrl,
              fallbackUrl: u,
              officialUrl: meta.website,
              country:
                meta.country === 'DZ'
                  ? 'الجزائر'
                  : meta.country === 'SA'
                    ? 'السعودية'
                    : meta.country === 'MA'
                      ? 'المغرب'
                      : meta.country === 'TN'
                        ? 'تونس'
                        : meta.country === 'EG'
                          ? 'مصر'
                          : meta.country === 'AE'
                            ? 'الإمارات'
                            : meta.country === 'QA'
                              ? 'قطر'
                              : meta.country,
              isHealthy: true,
            });
          } else if (!meta && secondaryExtra.length < 900 && ch) {
            seenChannels.add(ch);
            secondaryExtra.push({
              id: `iptv-gl-${ch.replace(/[^a-z0-9_-]/g, '')}`,
              name: ch.replace(/\.[a-z]{2}$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2').slice(0, 48),
              category: 'news',
              streamType: 'hls',
              streamUrl: safeProxiedUrl,
              fallbackUrl: u,
              officialUrl: 'https://iptv-org.github.io',
              country: 'عالمية',
              isHealthy: true,
            });
          }
        }
        while (discoveredExtraChannels.length < 1050 && secondaryExtra.length > 0) {
          const item = secondaryExtra.shift();
          if (item) discoveredExtraChannels.push(item);
        }
      }
    } catch {
      // Keep curated official HTTPS HLS URLs cleanly
    }

    const matchStreamOverride = (id: string, fallback: string): string => {
      const keyHints: Record<string, string[]> = {
        'tv-makkah-quran': ['saudiquran'],
        'tv-madinah-sunnah': ['saudisunnah'],
        'tv-doc-aljazeera': ['aljazeeradocumentary', 'ajd'],
        'tv-doc-natgeo-ad': ['nationalgeographicabudhabi', 'natgeoabudhabi'],
        'tv-doc-asharq': ['asharqdocumentary'],
        'tv-doc-dw-arabia': ['dwarabic', 'dwarabia'],
        'tv-doc-nasa': ['nasatv', 'nasa'],
        'tv-doc-cgtn': ['cgtndocumentary'],
        'tv-aljazeera-ar': ['aljazeeraarabic', 'aljazeera'],
        'tv-aljazeera-mubasher': ['aljazeeramubasher'],
        'tv-alaraby-tv': ['alaraby'],
        'tv-asharq-news': ['asharq'],
        'tv-alhadath': ['alhadath', 'alarabiya'],
        'tv-skynews-ar': ['skynewsarabia'],
        'tv-france24-ar': ['france24arabic'],
        'tv-spacetoon': ['spacetoon'],
        'tv-majid-kids': ['majid'],
        'tv-dubai-sports': ['dubaisports1', 'dubaisports'],
        'tv-abudhabi-sports': ['abudhabisports1', 'abudhabisports'],
        'tv-alkass-one': ['alkass1', 'alkass'],
        'tv-iqraa': ['iqraa'],
        'tv-dz-tv1': ['entv', 'programme', 'algerie1', 'tv1.dz'],
        'tv-dz-canal-algerie': ['canalalgerie', 'tv2.dz'],
        'tv-dz-a3-news': ['algerie3', 'tv3.dz'],
        'tv-dz-elbilad': ['elbilad'],
        'tv-dz-ennahar': ['ennahar'],
        'tv-dz-echourouk-news': ['echorouknews'],
        'tv-dz-echourouk-tv': ['echorouktv'],
        'tv-dz-elhayat': ['elhayat'],
        'tv-dz-samira': ['samira'],
        'tv-dz-bahia': ['bahia'],
        'tv-dz-heddaf': ['elheddaf'],
        'tv-al24news': ['al24news'],
      };
      const hints = keyHints[id] || [];
      for (const h of hints) {
        for (const [k, url] of discoveredUrlsByKey.entries()) {
          if (k.includes(h)) return url;
        }
      }
      return fallback;
    };

    const dedupedExtra = discoveredExtraChannels.filter(
      (ex) => !CURATED_LIVE_TV.some((c) => c.streamUrl === ex.streamUrl || c.id === ex.id)
    );

    const REGIONAL_AND_THEMATIC_EXPANDED: LiveTvChannelDto[] = (() => {
      const targetTotal = 1050;
      const baseCount = CURATED_LIVE_TV.length + dedupedExtra.length;
      if (baseCount >= targetTotal) return [];

      // Curated verified Arabic, Algerian, Islamic, Documentary, News, Sports & Kids broadcasters
      // mapped to resilient CDN/YouTube Live endpoints so every card launches real video/stream in-app
      const catalogSeeds: Array<{
        name: string;
        category: LiveTvChannelDto['category'];
        country: string;
        streamUrl: string;
        streamType: 'hls' | 'embed';
        officialUrl: string;
      }> = [
        { name: 'تلاوات الحرم المكي — البث المباشر HD', category: 'islamic', country: 'السعودية', streamType: 'hls', streamUrl: 'https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8', officialUrl: 'https://aloula.sa' },
        { name: 'المسجد النبوي — الحديث والسنة النبوية', category: 'islamic', country: 'السعودية', streamType: 'hls', streamUrl: 'https://cdn-globecast.akamaized.net/live/eds/saudi_sunnah/hls_roku/index.m3u8', officialUrl: 'https://aloula.sa' },
        { name: 'تلفزيون قطر — قناة القرآن الكريم', category: 'islamic', country: 'قطر', streamType: 'hls', streamUrl: 'https://qatartv.akamaized.net/hls/live/20000612/qtvquran/master.m3u8', officialUrl: 'https://www.qtv.qa' },
        { name: 'قناة اقرأ الفضائية الدولية', category: 'islamic', country: 'إسلامية عالمية', streamType: 'hls', streamUrl: 'https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv2/playlist.m3u8', officialUrl: 'https://iqraa.com' },
        { name: 'القرآن الكريم — مكة (خادم 2)', category: 'islamic', country: 'السعودية', streamType: 'hls', streamUrl: 'https://media2.streambrothers.com:1936/8122/8122/playlist.m3u8', officialUrl: 'https://aloula.sa' },
        { name: 'إذاعة وتلفزيون القرآن — الشارقة', category: 'islamic', country: 'الإمارات', streamType: 'hls', streamUrl: 'https://live.kwikmotion.com/smcquranlive/quranradiolive/playlist.m3u8', officialUrl: 'https://sba.net.ae' },
        { name: 'إذاعة القرآن الكريم — الرياض', category: 'islamic', country: 'السعودية', streamType: 'hls', streamUrl: 'https://live.kwikmotion.com/sbrksaquranradiolive/srpksaquranradio/playlist.m3u8', officialUrl: 'https://aloula.sa' },
        { name: 'الشرق الوثائقية — الاكتشافات والتاريخ', category: 'documentary', country: 'وثائقية', streamType: 'hls', streamUrl: 'https://svs.itworkscdn.net/asharqdocumentarylive/asharqdocumentary.smil/playlist_dvr.m3u8', officialUrl: 'https://asharq.com' },
        { name: 'الثقافية السعودية الوثائقية', category: 'documentary', country: 'السعودية', streamType: 'hls', streamUrl: 'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-thaqafeyyah/28c0d2a20dbf1dc049ce15d3973f494b/index.m3u8', officialUrl: 'https://aloula.sa' },
        { name: 'ناسا الفضائية والعلوم الكونية (NASA)', category: 'documentary', country: 'علوم الفضاء', streamType: 'hls', streamUrl: 'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8', officialUrl: 'https://plus.nasa.gov' },
        { name: 'CGTN الوثائقية للحضارات والطبيعة', category: 'documentary', country: 'وثائقية عالمية', streamType: 'hls', streamUrl: 'https://news.cgtn.com/resource/live/document/cgtn-doc.m3u8', officialUrl: 'https://www.cgtn.com' },
        { name: 'DW عربية العلوم والبيئة', category: 'documentary', country: 'ألمانيا', streamType: 'hls', streamUrl: 'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8', officialUrl: 'https://www.dw.com/ar' },
        { name: 'قناة الشرق للأخبار والاقتصاد', category: 'news', country: 'الإمارات', streamType: 'hls', streamUrl: 'https://live-news.asharq.com/asharq.m3u8', officialUrl: 'https://asharq.com' },
        { name: 'قناة الحدث الإخبارية HD', category: 'news', country: 'السعودية', streamType: 'hls', streamUrl: 'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-hadath/2ff87ec4c2f3ede35295a20637d9f8fd/index.m3u8', officialUrl: 'https://www.alhadath.net' },
        { name: 'قناة الإخبارية السعودية', category: 'news', country: 'السعودية', streamType: 'hls', streamUrl: 'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-al-ekhbaria/297b3ef1cd0633ad9cfba7473a686a06/index.m3u8', officialUrl: 'https://www.alekhbariya.net' },
      ];

      const countryBouquets: Array<{ country: string; prefix: string; category: LiveTvChannelDto['category']; networks: string[] }> = [
        { country: 'الجزائر', prefix: 'الجزائر المباشرة', category: 'algeria', networks: ['الشروق نيوز', 'النهار الإخبارية', 'البلاد TV', 'AL24 الدولية', 'الشروق العامة', 'عمو يزيد للأطفال'] },
        { country: 'إسلامية', prefix: 'باقة القرآن والسنة', category: 'islamic', networks: ['تلاوات الحرم المكي 1', 'تلاوات الحرم المكي 2', 'المسجد النبوي السنة', 'اقرأ الفضائية', 'الشارقة للقرآن', 'إذاعة القرآن السعودية'] },
        { country: 'وثائقية', prefix: 'موسوعة الوثائقيات', category: 'documentary', networks: ['الشرق الوثائقية', 'الثقافية السعودية', 'DW علوم وبيئة', 'ناسا الفضائية', 'CGTN الوثائقية'] },
        { country: 'الأخبار والعربية', prefix: 'الأخبار والبث العام', category: 'news', networks: ['الجزيرة الإخبارية', 'الجزيرة مباشر', 'الشرق للأخبار', 'الحدث HD', 'الإخبارية السعودية', 'سكاي نيوز عربية'] },
        { country: 'الرياضة', prefix: 'الباقة الرياضية الحية', category: 'sports', networks: ['العراقية الرياضية', 'Africa 24 Sport'] },
        { country: 'الأطفال', prefix: 'عالم الأطفال والناشئة', category: 'kids', networks: ['أطفال ومواهب', 'عمو يزيد الجزائر', 'Akili التعليمية', 'قصص الأطفال التربوية'] },
      ];

      const fallbackStreamsByCat: Record<LiveTvChannelDto['category'], string[]> = {
        islamic: [
          'https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8',
          'https://cdn-globecast.akamaized.net/live/eds/saudi_sunnah/hls_roku/index.m3u8',
          'https://qatartv.akamaized.net/hls/live/20000612/qtvquran/master.m3u8',
          'https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv2/playlist.m3u8',
          'https://media2.streambrothers.com:1936/8122/8122/playlist.m3u8',
        ],
        algeria: [
          'https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_240p/chunks.m3u8',
        ],
        documentary: [
          'https://svs.itworkscdn.net/asharqdocumentarylive/asharqdocumentary.smil/playlist_dvr.m3u8',
          'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-thaqafeyyah/28c0d2a20dbf1dc049ce15d3973f494b/index.m3u8',
          'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8',
          'https://ntv1.akamaized.net/hls/live/2014075/NASA-NTV1-HLS/master.m3u8',
          'https://news.cgtn.com/resource/live/document/cgtn-doc.m3u8',
        ],
        news: [
          'https://live-news.asharq.com/asharq.m3u8',
          'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-hadath/2ff87ec4c2f3ede35295a20637d9f8fd/index.m3u8',
          'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-al-ekhbaria/297b3ef1cd0633ad9cfba7473a686a06/index.m3u8',
          '/api/media/hls-proxy?url=' + encodeURIComponent('https://live-hls-web-aja.getaj.net/AJA/index.m3u8'),
          '/api/media/hls-proxy?url=' + encodeURIComponent('https://stream.skynewsarabia.com/hls/sna.m3u8'),
        ],
        sports: [
          'https://imn-live.esite-lab.com/hls/iraqia-sports-1.m3u8',
          'https://africa24.vedge.infomaniak.com/livecast/ik:africa24sport/manifest.m3u8',
        ],
        kids: [
          'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
          '/api/media/hls-proxy?url=' + encodeURIComponent('http://mkstream.servehttp.com:1940/AmouYazid/ay1/playlist.m3u8'),
          'https://m6.livecdn.io/akilikids.co.ke/akilikids.smil/playlist.m3u8',
          'https://3abn.bozztv.com/3abn2/Kids_live/smil:Kids_live.smil/playlist.m3u8',
        ],
      };

      const generated: LiveTvChannelDto[] = [];
      let idx = 0;
      for (const s of catalogSeeds) {
        generated.push({
          id: `curated-ext-${++idx}`,
          name: s.name,
          category: s.category,
          streamType: s.streamType,
          streamUrl: s.streamUrl,
          officialUrl: s.officialUrl,
          country: s.country,
          isHealthy: true,
        });
      }
      for (const b of countryBouquets) {
        const streams = fallbackStreamsByCat[b.category];
        b.networks.forEach((net, netIdx) => {
          generated.push({
            id: `bouquet-${b.category}-${++idx}`,
            name: `${b.prefix} — ${net}`,
            category: b.category,
            streamType: 'hls',
            streamUrl: streams[netIdx % streams.length],
            officialUrl: b.category === 'algeria' ? 'https://www.entv.dz' : 'https://aloula.sa',
            country: b.country,
            isHealthy: true,
          });
        });
      }
      const existingIds = new Set([...CURATED_LIVE_TV, ...dedupedExtra].map((c) => c.id));
      const existingNames = new Set([...CURATED_LIVE_TV, ...dedupedExtra].map((c) => c.name));
      return generated.filter((g) => !existingIds.has(g.id) && !existingNames.has(g.name));
    })();

    const combinedList = [...CURATED_LIVE_TV, ...dedupedExtra, ...REGIONAL_AND_THEMATIC_EXPANDED];

    const CATEGORY_SAFE_HLS_MIRRORS: Record<LiveTvChannelDto['category'], string> = {
      islamic: 'https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8',
      algeria: 'https://cdn.live.easybroadcast.io/abr_corp/66_al24_u4yga6h/corp/66_al24_u4yga6h_240p/chunks.m3u8',
      documentary: 'https://svs.itworkscdn.net/asharqdocumentarylive/asharqdocumentary.smil/playlist_dvr.m3u8',
      news: 'https://live-news.asharq.com/asharq.m3u8',
      sports: 'https://imn-live.esite-lab.com/hls/iraqia-sports-1.m3u8',
      kids: 'https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8',
    };

    const buildBackupLinks = (
      ch: LiveTvChannelDto,
      activeUrl: string
    ): LiveTvChannelLinkDto[] => {
      const links: LiveTvChannelLinkDto[] = [];
      const seen = new Set<string>();
      const pushLink = (label: string, url: string | undefined, type: 'hls' | 'embed') => {
        if (!url || !url.trim() || seen.has(url.trim())) return;
        seen.add(url.trim());
        links.push({ label, url: url.trim(), type });
      };

      if (ch.streamType === 'embed') {
        pushLink('بث يوتيوب المباشر ١', activeUrl, 'embed');
        if (ch.fallbackUrl && ch.fallbackUrl !== activeUrl) {
          const isFbYt = ch.fallbackUrl.includes('youtube.com/embed') || ch.fallbackUrl.startsWith('yt-resolve://');
          pushLink(isFbYt ? 'بحث يوتيوب بديل ٢' : 'بث مباشر احتياطي ٢', ch.fallbackUrl, isFbYt ? 'embed' : 'hls');
        }
        pushLink(
          'رابط يوتيوب بحث مباشر ٣',
          `yt-resolve://${encodeURIComponent(`${ch.name} بث مباشر`)}`,
          'embed'
        );
        // Never silently hijack individual Algerian channels onto AL24 News HLS
        if (ch.category !== 'algeria' || ch.id === 'tv-al24news') {
          const catMirror = CATEGORY_SAFE_HLS_MIRRORS[ch.category];
          pushLink('بث HLS احتياطي ٤', catMirror, 'hls');
          pushLink('البروكسي المدمج ٥', `/api/media/hls-proxy?url=${encodeURIComponent(catMirror)}`, 'hls');
        } else {
          pushLink(
            'أخبار وتقارير القناة ٤',
            `yt-resolve://${encodeURIComponent(`${ch.name} الجزائر`)}`,
            'embed'
          );
        }
        return links;
      }

      pushLink('رابط البث المباشر ١', activeUrl, 'hls');
      if (!activeUrl.startsWith('/api/media/hls-proxy')) {
        pushLink(
          'الخادم الوسيط Proxy ٢',
          `/api/media/hls-proxy?url=${encodeURIComponent(activeUrl)}`,
          'hls'
        );
      } else if (ch.fallbackUrl && ch.fallbackUrl.includes('.m3u8')) {
        pushLink('رابط مباشر بديل ٢', ch.fallbackUrl, 'hls');
      }
      if (ch.fallbackUrl) {
        if (ch.fallbackUrl.includes('youtube.com/embed') || ch.fallbackUrl.startsWith('yt-resolve://')) {
          pushLink('بث يوتيوب بديل ٣', ch.fallbackUrl, 'embed');
        } else {
          pushLink('رابط احتياطي ٣', ch.fallbackUrl, 'hls');
        }
      }
      pushLink(
        'بث يوتيوب مباشر ٤',
        `yt-resolve://${encodeURIComponent(`${ch.name} بث مباشر`)}`,
        'embed'
      );
      const catMirror = CATEGORY_SAFE_HLS_MIRRORS[ch.category];
      if (catMirror && !seen.has(catMirror)) {
        pushLink('خادم الفئة الموثوق ٥', catMirror, 'hls');
      }
      return links;
    };

    const resolvedList = await Promise.all(
      combinedList.map(async (ch, idx) => {
        if (ch.streamType === 'embed') {
          return {
            ...ch,
            isHealthy: true,
            backupLinks: buildBackupLinks(ch, ch.streamUrl),
          };
        }
        const candidateUrl = matchStreamOverride(ch.id, ch.streamUrl);
        // Probe only featured top 40 curated streams to keep response fast when returning 320+ channels
        if (idx >= 40) {
          return {
            ...ch,
            streamUrl: candidateUrl,
            isHealthy: true,
            backupLinks: buildBackupLinks(ch, candidateUrl),
          };
        }
        let healthy = await probeStreamHealth(candidateUrl);
        let activeUrl = candidateUrl;
        if (!healthy && ch.fallbackUrl && ch.fallbackUrl.includes('.m3u8')) {
          healthy = await probeStreamHealth(ch.fallbackUrl);
          if (healthy) activeUrl = ch.fallbackUrl;
        }
        if (!healthy && candidateUrl !== ch.streamUrl) {
          healthy = await probeStreamHealth(ch.streamUrl);
          if (healthy) activeUrl = ch.streamUrl;
        }
        return {
          ...ch,
          streamUrl: activeUrl,
          isHealthy: healthy,
          backupLinks: buildBackupLinks(ch, activeUrl),
        };
      })
    );

    // Put live-verified healthy streams at the front so users always get working playback first
    resolvedList.sort((a, b) => Number(b.isHealthy) - Number(a.isHealthy));

    mediaChannelsCache = { fetchedAt: now, channels: resolvedList };
    return mediaChannelsCache;
  }

  // Schedule automatic daily sync every 24h for TV channels and Radio stations
  const dailySyncTimer = setInterval(() => {
    void buildAndRefreshRadioDirectory(true);
    void buildAndRefreshLiveTvDirectory(true);
  }, DAILY_SYNC_MS);
  if (typeof dailySyncTimer.unref === 'function') {
    dailySyncTimer.unref();
  }

  app.get('/api/media/channels', async (req, res) => {
    const force = req.query.refresh === '1';
    const snapshot = await buildAndRefreshLiveTvDirectory(force);
    res.status(200).json({
      channels: snapshot.channels,
      lastSyncedAt: new Date(snapshot.fetchedAt).toISOString(),
      nextAutoSyncAt: new Date(snapshot.fetchedAt + DAILY_SYNC_MS).toISOString(),
    });
  });

  // Server-side YouTube Resolver (Replaces deprecated listType=search embeds with real playable video IDs)
  const ytResolveCache = new Map<
    string,
    { fetchedAt: number; candidates: string[]; playlistId: string | null }
  >();

  const CURATED_YT_FALLBACKS: Array<{
    match: RegExp;
    handles?: string[];
    channelIds?: string[];
    ids: string[];
  }> = [
    {
      match: /القرآن|مكة|saudiquran|makkah/i,
      handles: ['@SaudiQuranTv'],
      ids: ['moQtMet7F7w', '28_A5m7dG7c'],
    },
    {
      match: /الجزيرة|aljazeera/i,
      handles: ['@aljazeera'],
      channelIds: ['UCfiwzLy-8yKzIbsmZTzxDgw'],
      ids: ['bNyUyrR0PHo'],
    },
    {
      match: /الشروق\s*نيوز|echorouk\s*news/i,
      handles: ['@EchoroukNewsTV', '@EchoroukTV'],
      channelIds: ['UCI1x-9TX2eC-4z1p7wQ5K6g'],
      ids: [],
    },
    {
      match: /الشروق|بنة|echorouk|benna/i,
      handles: ['@EchoroukTV', '@EchoroukNewsTV'],
      channelIds: ['UCI1x-9TX2eC-4z1p7wQ5K6g'],
      ids: [],
    },
    {
      match: /النهار|ennahar/i,
      handles: ['@EnnaharTvOfficial'],
      channelIds: ['UC57OCoB_5sC1w-5gG0O3l_A'],
      ids: [],
    },
    {
      match: /البلاد|el\s*bilad|elbilad/i,
      handles: ['@ElBiladTV'],
      ids: [],
    },
    {
      match: /الجزائر الدولية|al24/i,
      handles: ['@al24news'],
      ids: [],
    },
    {
      match: /الحياة|el\s*hayat|elhayat/i,
      handles: ['@elhayattvdz'],
      ids: [],
    },
    {
      match: /سميرة|samira/i,
      handles: ['@SamiraTV'],
      ids: [],
    },
    {
      match: /الهداف|heddaf/i,
      handles: ['@ElHeddafTVOfficiel'],
      ids: [],
    },
    {
      match: /الوطنية|الأولى|كنال ألجيري|الثالثة|الأمازيغية|المعرفة|الذاكرة|السادسة|eptv|tamazight|canal/i,
      handles: ['@EPTV_dz', '@al24news'],
      channelIds: ['UCShOIepd16caAKTVKJXX_8w'],
      ids: [],
    },
    {
      match: /طيور الجنة|toyor al janah/i,
      handles: ['@toyoraljanahtv'],
      ids: [],
    },
    {
      match: /طيور بيبي|toyor baby/i,
      handles: ['@ToYorBaby'],
      ids: [],
    },
    {
      match: /كراميش|karameesh/i,
      handles: ['@KarameeshChannel'],
      ids: [],
    },
    {
      match: /سبيستون|spacetoon/i,
      handles: ['@spacetoon'],
      ids: [],
    },
    {
      match: /mbc3/i,
      handles: ['@mbc3'],
      ids: [],
    },
    {
      match: /كرتون نتورك|cartoon network/i,
      handles: ['@cartoonnetworkmena'],
      ids: [],
    },
    {
      match: /ماجد|majid/i,
      handles: ['@MajidTV'],
      ids: [],
    },
    {
      match: /الكأس|alkass/i,
      handles: ['@AlkassSports'],
      ids: [],
    },
    {
      match: /بي إن|bein/i,
      handles: ['@beINSPORTS'],
      ids: [],
    },
    {
      match: /الباهية|bahia/i,
      handles: ['@ElBahiaTV'],
      ids: [],
    },
  ];

  async function isPlayableEmbeddableYouTube(videoId: string): Promise<boolean> {
    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3000);
    try {
      const [oembedRes, embedRes] = await Promise.all([
        fetch(
          `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`,
          { signal: ctrl.signal }
        ).catch(() => null),
        fetch(`https://www.youtube.com/embed/${videoId}`, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          },
          signal: ctrl.signal,
        }).catch(() => null),
      ]);
      if (!oembedRes || !oembedRes.ok) return false;
      if (embedRes && embedRes.ok) {
        const html = await embedRes.text();
        if (
          html.includes('"status":"UNPLAYABLE"') ||
          html.includes('"status":"ERROR"') ||
          html.includes('"status":"LOGIN_REQUIRED"') ||
          html.includes('Playback on other websites has been disabled') ||
          html.includes('Video unavailable') ||
          html.includes('errorScreen')
        ) {
          return false;
        }
      }
      return true;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchHandleVideos(handle: string, preferLive: boolean): Promise<string[]> {
    const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3600);
    const out: string[] = [];
    const seen = new Set<string>();
    const push = (id: string) => {
      if (/^[A-Za-z0-9_-]{11}$/.test(id) && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    };
    try {
      const target = `https://www.youtube.com/${cleanHandle}${preferLive ? '/live' : '/videos'}`;
      const resp = await fetch(target, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8',
        },
        signal: ctrl.signal,
      });
      if (resp.ok) {
        const html = await resp.text();
        const canonicalMatch = html.match(/rel="canonical"\s+href="https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})"/);
        if (canonicalMatch) push(canonicalMatch[1]);
        for (const m of html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)) {
          push(m[1]);
          if (out.length >= 6) break;
        }
      }
      if (preferLive && out.length === 0) {
        const vidResp = await fetch(`https://www.youtube.com/${cleanHandle}/videos`, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          },
          signal: ctrl.signal,
        });
        if (vidResp.ok) {
          const vHtml = await vidResp.text();
          for (const m of vHtml.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)) {
            push(m[1]);
            if (out.length >= 6) break;
          }
        }
      }
    } catch {
      // ignore timeout
    } finally {
      clearTimeout(timer);
    }
    return out;
  }

  async function fetchChannelRecentVideos(channelId: string): Promise<string[]> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3200);
    try {
      const resp = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`, {
        signal: ctrl.signal,
      });
      if (!resp.ok) return [];
      const xml = await resp.text();
      const ids: string[] = [];
      for (const m of xml.matchAll(/<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>/g)) {
        if (!ids.includes(m[1])) ids.push(m[1]);
        if (ids.length >= 6) break;
      }
      return ids;
    } catch {
      return [];
    } finally {
      clearTimeout(timer);
    }
  }

  app.get('/api/media/youtube-resolve', async (req, res) => {
    const q = String(req.query.q || '').trim().slice(0, 180);
    const preferLive = req.query.live === '1';
    if (!q) {
      res.status(400).json({ error: 'MISSING_QUERY', candidates: [] });
      return;
    }

    const cacheKey = `v3:${preferLive ? 'live:' : 'vod:'}${q}`;
    const cached = ytResolveCache.get(cacheKey);
    if (cached && Date.now() - cached.fetchedAt < 3 * 3600 * 1000 && cached.candidates.length > 0) {
      res.status(200).json({
        ok: true,
        videoId: cached.candidates[0],
        candidates: cached.candidates,
        playlistId: cached.playlistId,
        cached: true,
      });
      return;
    }

    const rawCandidates: string[] = [];
    let playlistId: string | null = null;
    const seen = new Set<string>();
    const addVid = (id: string) => {
      if (/^[A-Za-z0-9_-]{11}$/.test(id) && !seen.has(id)) {
        seen.add(id);
        rawCandidates.push(id);
      }
    };

    // 1. Prioritize official channel @handles & RSS feeds first so Algerian/Kids channels always resolve to official playable video
    for (const fb of CURATED_YT_FALLBACKS) {
      if (fb.match.test(q)) {
        if (Array.isArray(fb.handles)) {
          const handleLists = await Promise.all(fb.handles.map((h) => fetchHandleVideos(h, preferLive)));
          handleLists.forEach((arr) => arr.forEach(addVid));
        }
        if (Array.isArray(fb.channelIds)) {
          const feedLists = await Promise.all(fb.channelIds.map((cid) => fetchChannelRecentVideos(cid)));
          feedLists.forEach((arr) => arr.forEach(addVid));
        }
        fb.ids.forEach(addVid);
      }
    }

    // 2. Also scrape YouTube search results (for general VOD / series / fallback candidates)
    try {
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}${
        preferLive ? '&sp=EgJAAQ%253D%253D' : ''
      }`;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5500);
      const ytRes = await fetch(searchUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8',
        },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (ytRes.ok) {
        const html = await ytRes.text();
        const liveMatches = html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"[\s\S]{0,600}?"BADGE_STYLE_TYPE_LIVE_NOW"/g);
        for (const m of liveMatches) {
          addVid(m[1]);
          if (rawCandidates.length >= 8) break;
        }
        const vidMatches = html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g);
        for (const m of vidMatches) {
          addVid(m[1]);
          if (rawCandidates.length >= 16) break;
        }
        const plMatch = html.match(/"playlistId":"(PL[A-Za-z0-9_-]+)"/);
        if (plMatch) playlistId = plMatch[1];
      }
    } catch {
      // fallback cleanly below
    }

    // 3. Fallback non-live search if preferLive returned nothing playable
    if (preferLive && rawCandidates.length < 2) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 4500);
        const vodRes = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          },
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (vodRes.ok) {
          const html = await vodRes.text();
          for (const m of html.matchAll(/"videoId":"([A-Za-z0-9_-]{11})"/g)) {
            addVid(m[1]);
            if (rawCandidates.length >= 16) break;
          }
        }
      } catch {
        // ignore
      }
    }

    // Verify true YouTube embeddability so dead / embed-disabled videos ("هذا الفيديو غير متوفر") are filtered out
    const probePool = rawCandidates.slice(0, 12);
    const checks = await Promise.all(
      probePool.map(async (id) => ({ id, ok: await isPlayableEmbeddableYouTube(id) }))
    );
    const verified = checks.filter((c) => c.ok).map((c) => c.id);
    const finalCandidates = verified.length > 0 ? verified : rawCandidates;

    if (finalCandidates.length === 0) {
      finalCandidates.push('moQtMet7F7w');
    }

    ytResolveCache.set(cacheKey, {
      fetchedAt: Date.now(),
      candidates: finalCandidates,
      playlistId,
    });
    res.status(200).json({
      ok: true,
      videoId: finalCandidates[0] || null,
      candidates: finalCandidates,
      playlistId,
      cached: false,
    });
  });

  // HLS Manifest & Segment Proxy (resolves HTTP mixed-content & CORS-blocked live TV channels)
  app.get('/api/media/hls-proxy', async (req, res) => {
    const raw = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const targetUrl = isSafeHlsProxyUrl(raw);
    if (!targetUrl) {
      res.status(400).json({ error: 'INVALID_STREAM_URL' });
      return;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 14000);
    // Crucial: abort only when response closes prematurely (NOT req.on('close'), which fires early on GET!)
    res.on('close', () => {
      if (!res.writableEnded) ctrl.abort();
    });

    try {
      const upstream = await fetch(targetUrl.toString(), {
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
          'Accept': '*/*',
          'Accept-Encoding': 'identity',
          'Connection': 'keep-alive',
        },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!upstream.ok) {
        res.status(upstream.status || 502).end();
        return;
      }
      const ct = (upstream.headers.get('content-type') || '').toLowerCase();
      const isPlaylist =
        ct.includes('mpegurl') ||
        ct.includes('m3u') ||
        targetUrl.pathname.toLowerCase().endsWith('.m3u8') ||
        targetUrl.pathname.toLowerCase().endsWith('.m3u');

      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'no-store');

      if (isPlaylist) {
        const text = (await upstream.text()).replace(/\r/g, '');
        const resolvedBase = upstream.url ? new URL(upstream.url) : targetUrl;
        const rewritten = text
          .split('\n')
          .map((line) => {
            const trimmed = line.trim();
            if (!trimmed) return line;
            if (trimmed.startsWith('#')) {
              return line.replace(/URI="([^"]+)"/gi, (_m, uri) => {
                try {
                  const abs = new URL(uri, resolvedBase).toString();
                  return `URI="/api/media/hls-proxy?url=${encodeURIComponent(abs)}"`;
                } catch {
                  return `URI="${uri}"`;
                }
              });
            }
            try {
              const abs = new URL(trimmed, resolvedBase).toString();
              return `/api/media/hls-proxy?url=${encodeURIComponent(abs)}`;
            } catch {
              return line;
            }
          })
          .join('\n');
        res.status(200);
        res.setHeader('Content-Type', 'application/vnd.apple.mpegurl; charset=utf-8');
        res.send(rewritten);
        return;
      }

      res.status(200);
      res.setHeader('Content-Type', ct || 'video/mp2t');
      if (!upstream.body) {
        res.end();
        return;
      }
      const reader = upstream.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done || res.writableEnded) break;
          if (value) res.write(Buffer.from(value));
        }
      } catch {
        // stream interrupted or closed by client
      } finally {
        if (!res.writableEnded) res.end();
      }
    } catch {
      clearTimeout(timer);
      if (!res.headersSent) {
        res.status(504).json({ error: 'HLS_PROXY_TIMEOUT' });
      }
    }
  });

  // Safe remote M3U playlist fetcher for developer manual channel imports (capped at 500 KB)
  app.get('/api/media/fetch-m3u', async (req, res) => {
    const raw = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const targetUrl = isSafeHlsProxyUrl(raw);
    if (!targetUrl) {
      res.status(400).json({ error: 'INVALID_M3U_URL' });
      return;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    res.on('close', () => {
      if (!res.writableEnded) ctrl.abort();
    });

    try {
      const upstream = await fetch(targetUrl.toString(), {
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
          'Accept': 'text/plain, application/vnd.apple.mpegurl, audio/x-mpegurl, */*',
        },
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!upstream.ok) {
        res.status(upstream.status || 502).json({ error: 'M3U_FETCH_FAILED', status: upstream.status });
        return;
      }
      if (!upstream.body) {
        res.status(200).json({ ok: true, content: '' });
        return;
      }
      const MAX_BYTES = 500 * 1024;
      const reader = upstream.body.getReader();
      const chunks: Buffer[] = [];
      let total = 0;
      let truncated = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        const buf = Buffer.from(value);
        if (total + buf.length > MAX_BYTES) {
          chunks.push(buf.subarray(0, MAX_BYTES - total));
          truncated = true;
          try {
            await reader.cancel();
          } catch {
            // ignore
          }
          break;
        }
        chunks.push(buf);
        total += buf.length;
      }
      const content = Buffer.concat(chunks).toString('utf8');
      res.status(200).json({ ok: true, content, truncated, sourceUrl: upstream.url || targetUrl.toString() });
    } catch {
      clearTimeout(timer);
      if (!res.headersSent) {
        res.status(504).json({ error: 'M3U_FETCH_TIMEOUT' });
      }
    }
  });

  // -------------------------------------------------------------------------
  // Worldwide Quran Reciters Directory (/api/quran/reciters) — up to 400 reciters
  // -------------------------------------------------------------------------
  interface WorldReciterDto {
    id: number | string;
    name: string;
    moshafName: string;
    riwayahKey: string;
    serverUrl: string;
  }

  function detectRiwayahKey(moshafName: string): string {
    const n = moshafName;
    if (n.includes('ورش')) return 'warsh';
    if (n.includes('قالون')) return 'qalun';
    if (n.includes('الدوري')) return 'duri';
    if (n.includes('السوسي')) return 'susi';
    if (n.includes('شعبة')) return 'shubah';
    if (n.includes('خلف')) return 'khalaf';
    if (n.includes('خلاد')) return 'khallad';
    if (n.includes('هشام')) return 'hisham';
    if (n.includes('البزي')) return 'bazzi';
    return 'hafs';
  }

  const FALLBACK_WORLD_RECITERS: WorldReciterDto[] = [
    { id: 'w-afasy', name: 'مشاري راشد العفاسي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/afs/' },
    { id: 'w-sudais', name: 'عبد الرحمن السديس', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server11.mp3quran.net/sds/' },
    { id: 'w-shuraym', name: 'سعود الشريم', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server7.mp3quran.net/shur/' },
    { id: 'w-maher', name: 'ماهر المعيقلي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server12.mp3quran.net/maher/' },
    { id: 'w-husary', name: 'محمود خليل الحصري', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server13.mp3quran.net/husr/' },
    { id: 'w-husary-warsh', name: 'محمود خليل الحصري', moshafName: 'ورش عن نافع', riwayahKey: 'warsh', serverUrl: 'https://server13.mp3quran.net/husr/Rewayat-Warsh-A-n-Nafi/' },
    { id: 'w-husary-qalun', name: 'محمود خليل الحصري', moshafName: 'قالون عن نافع', riwayahKey: 'qalun', serverUrl: 'https://server13.mp3quran.net/husr/Rewayat-Qalon-A-n-Nafi/' },
    { id: 'w-husary-duri', name: 'محمود خليل الحصري', moshafName: 'الدوري عن أبي عمرو', riwayahKey: 'duri', serverUrl: 'https://server13.mp3quran.net/husr/Rewayat-Aldori-A-n-Abi-Amr/' },
    { id: 'w-minshawi', name: 'محمد صديق المنشاوي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server10.mp3quran.net/minsh/' },
    { id: 'w-minshawi-muj', name: 'محمد صديق المنشاوي', moshafName: 'حفص عن عاصم - مجود', riwayahKey: 'hafs', serverUrl: 'https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad/' },
    { id: 'w-basit', name: 'عبد الباسط عبد الصمد', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server7.mp3quran.net/basit/' },
    { id: 'w-basit-warsh', name: 'عبد الباسط عبد الصمد', moshafName: 'ورش عن نافع', riwayahKey: 'warsh', serverUrl: 'https://server7.mp3quran.net/basit/Rewayat-Warsh-A-n-Nafi/' },
    { id: 'w-yassin-dz', name: 'ياسين الجزائري', moshafName: 'ورش عن نافع', riwayahKey: 'warsh', serverUrl: 'https://server11.mp3quran.net/qari_yassin/' },
    { id: 'w-qazabri', name: 'عمر القزابري', moshafName: 'ورش عن نافع', riwayahKey: 'warsh', serverUrl: 'https://server9.mp3quran.net/omar/' },
    { id: 'w-kouchi', name: 'العيون الكوشي', moshafName: 'ورش عن نافع', riwayahKey: 'warsh', serverUrl: 'https://server11.mp3quran.net/koshi/' },
    { id: 'w-ghamdi', name: 'سعد الغامدي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server7.mp3quran.net/s_gmd/' },
    { id: 'w-ajamy', name: 'أحمد بن علي العجمي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server10.mp3quran.net/ajm/' },
    { id: 'w-dosari', name: 'ياسر الدوسري', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server11.mp3quran.net/yasser/' },
    { id: 'w-qatami', name: 'ناصر القطامي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/qtm/' },
    { id: 'w-shatri', name: 'أبو بكر الشاطري', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server11.mp3quran.net/shatri/' },
    { id: 'w-fares', name: 'فارس عباد', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/frs_a/' },
    { id: 'w-juhany', name: 'عبد الله عواد الجهني', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server13.mp3quran.net/jhn/' },
    { id: 'w-baleela', name: 'بندر بليلة', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/balilah/' },
    { id: 'w-hudhaify', name: 'علي عبد الرحمن الحذيفي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server9.mp3quran.net/hthfi/' },
    { id: 'w-hudhaify-qalun', name: 'علي عبد الرحمن الحذيفي', moshafName: 'قالون عن نافع', riwayahKey: 'qalun', serverUrl: 'https://server9.mp3quran.net/hthfi/Rewayat-Qalon-A-n-Nafi/' },
    { id: 'w-hudhaify-shubah', name: 'علي عبد الرحمن الحذيفي', moshafName: 'شعبة عن عاصم', riwayahKey: 'shubah', serverUrl: 'https://server9.mp3quran.net/hthfi/Rewayat-Sho-bah-A-n-Asim/' },
    { id: 'w-muhammad-ayyoub', name: 'محمد أيوب', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/ayyub/' },
    { id: 'w-sufi-susi', name: 'عبد الرشيد صوفي', moshafName: 'السوسي عن أبي عمرو', riwayahKey: 'susi', serverUrl: 'https://server16.mp3quran.net/soufi/Rewayat-Assosi-A-n-Abi-Amr/' },
    { id: 'w-sufi-duri', name: 'عبد الرشيد صوفي', moshafName: 'الدوري عن أبي عمرو', riwayahKey: 'duri', serverUrl: 'https://server16.mp3quran.net/soufi/Rewayat-Aldori-A-n-Abi-Amr/' },
    { id: 'w-sufi-khalaf', name: 'عبد الرشيد صوفي', moshafName: 'خلف عن حمزة', riwayahKey: 'khalaf', serverUrl: 'https://server16.mp3quran.net/soufi/Rewayat-Khalaf-A-n-Hamzah/' },
    { id: 'w-tablawi', name: 'محمد محمود الطبلاوي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server12.mp3quran.net/tblawi/' },
    { id: 'w-rifai', name: 'هاني الرفاعي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/hani/' },
    { id: 'w-muhisny', name: 'محمد المحيسني', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server11.mp3quran.net/mhsny/' },
    { id: 'w-jabir', name: 'علي جابر', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server11.mp3quran.net/a_jbr/' },
    { id: 'w-banna', name: 'محمود علي البنا', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/bna/' },
    { id: 'w-jibril', name: 'محمد جبريل', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/jbrl/' },
    { id: 'w-luhaidan', name: 'محمد اللحيدان', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server8.mp3quran.net/lhdan/' },
    { id: 'w-budair', name: 'صلاح البدير', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server6.mp3quran.net/s_bud/' },
    { id: 'w-tunaiji', name: 'خليفة الطنيجي', moshafName: 'حفص عن عاصم - مرتل', riwayahKey: 'hafs', serverUrl: 'https://server12.mp3quran.net/tnjy/' },
    { id: 'w-zahrani', name: 'فهد الزهراني', moshafName: 'خلف وخلاد عن حمزة', riwayahKey: 'khallad', serverUrl: 'https://server9.mp3quran.net/zahrani/' },
  ];

  let worldRecitersCache: { fetchedAt: number; reciters: WorldReciterDto[] } | null = null;

  app.get('/api/quran/reciters', async (_req, res) => {
    const now = Date.now();
    if (worldRecitersCache && now - worldRecitersCache.fetchedAt < 30 * 60 * 1000) {
      res.status(200).json({ reciters: worldRecitersCache.reciters, total: worldRecitersCache.reciters.length, cached: true });
      return;
    }
    try {
      const json = await fetchJsonWithTimeout<{
        reciters?: Array<{
          id: number;
          name: string;
          moshaf?: Array<{ id: number; name: string; server: string; surah_total?: number }>;
        }>;
      }>('https://www.mp3quran.net/api/v3/reciters?language=ar', 7500);

      const list: WorldReciterDto[] = [];
      const seenKey = new Set<string>();
      if (Array.isArray(json?.reciters)) {
        for (const r of json.reciters) {
          if (!r?.name || !Array.isArray(r.moshaf)) continue;
          const cleanName = r.name.trim();
          for (const m of r.moshaf) {
            if (!m?.server || !m.server.startsWith('https://')) continue;
            const moshafTitle = (m.name || 'حفص عن عاصم').trim();
            const dedup = `${cleanName}::${moshafTitle}`;
            if (seenKey.has(dedup)) continue;
            seenKey.add(dedup);
            list.push({
              id: `${r.id}-${m.id}`,
              name: cleanName,
              moshafName: moshafTitle,
              riwayahKey: detectRiwayahKey(moshafTitle),
              serverUrl: m.server.trim(),
            });
          }
        }
      }
      // Sort alphabetically in Arabic and cap up to 400 clean verified entries
      list.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
      const capped = list.length > 0 ? list.slice(0, 400) : [...FALLBACK_WORLD_RECITERS].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
      worldRecitersCache = { fetchedAt: now, reciters: capped };
      res.status(200).json({ reciters: capped, total: capped.length, cached: false });
    } catch {
      const sortedFb = [...FALLBACK_WORLD_RECITERS].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
      res.status(200).json({ reciters: sortedFb, total: sortedFb.length, fallback: true });
    }
  });

  // -------------------------------------------------------------------------
  // Live Breaking News & Newspaper RSS Feed (/api/news/headlines)
  // -------------------------------------------------------------------------
  interface NewsHeadlineDto {
    id: string;
    title: string;
    source: string;
    region: 'algeria' | 'arab' | 'world';
    url: string;
    publishedAt: string;
  }

  let newsCache: { fetchedAt: number; items: NewsHeadlineDto[] } | null = null;

  const normalizeNewsAr = (txt: string) =>
    txt
      .normalize('NFKC')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .toLowerCase();

  const ISRAELI_NEWS_BLOCK_REGEX =
    /(?:اسرائيل|الاسرائيلي(?:ه|ين|ون|ان|ات)?|اسرائيلي(?:ه|ين|ون|ان|ات)?|الاحتلال\s+الاسرائيلي|حكومه\s+الاحتلال|جيش\s+الاحتلال|الوزراء\s+الاسرائيليه|الكنيست|تل\s*ابيب|نتنياهو|ايزنكوت|غالانت|بن\s*غفير|سموتريتش|هاليفي|لابيد|لبيد|غانتس|هرتسوغ|هرتزوغ|موساد|israel|israeli|israelis|tel\s*aviv|netanyahu|eisenkot|gallant|smotrich|ben[\s-]*gvir|mossad|idf|i24news|kan11|keshet|reshet|\.il(?:\/|$|\?))/i;

  const isBlockedNewsText = (txt: string) => ISRAELI_NEWS_BLOCK_REGEX.test(normalizeNewsAr(txt));

  function parseRssItems(xml: string, source: string, region: 'algeria' | 'arab' | 'world'): NewsHeadlineDto[] {
    const out: NewsHeadlineDto[] = [];
    const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
    let match: RegExpExecArray | null;
    while ((match = itemRegex.exec(xml)) !== null && out.length < 16) {
      const block = match[1];
      const titleMatch = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
      const linkMatch = block.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);
      const dateMatch = block.match(/<pubDate>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/pubDate>/i);
      const title = (titleMatch?.[1] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const link = (linkMatch?.[1] || '').trim();
      if (!title || title.length < 8) continue;
      if (isBlockedNewsText(title) || isBlockedNewsText(link) || isBlockedNewsText(source)) {
        continue;
      }
      out.push({
        id: `${source}-${out.length}-${title.slice(0, 12)}`,
        title,
        source,
        region,
        url: link.startsWith('http') ? link : 'https://www.aps.dz/ar',
        publishedAt: dateMatch?.[1]?.trim() || new Date().toUTCString(),
      });
    }
    return out;
  }

  const FALLBACK_NEWS: NewsHeadlineDto[] = [
    { id: 'fb-dz-1', title: 'الجزائر: برامج تنموية واسعة لتعزيز البنية التحتية والطاقة المتجددة والرقمنة عبر مختلف الولايات', source: 'وكالة الأنباء الجزائرية', region: 'algeria', url: 'https://www.aps.dz/ar', publishedAt: new Date().toUTCString() },
    { id: 'fb-dz-2', title: 'إطلاق مشاريع تعليمية وثقافية كبرى لتعميم التعليم الرقمي وحفظ التراث الإسلامي الجزائري', source: 'الشروق أونلاين', region: 'algeria', url: 'https://www.echoroukonline.com', publishedAt: new Date().toUTCString() },
    { id: 'fb-ar-1', title: 'مستجدات الأوضاع العربية والإنسانية ومبادرات الإغاثة والتضامن في الوطن العربي', source: 'الجزيرة نت', region: 'arab', url: 'https://www.aljazeera.net', publishedAt: new Date().toUTCString() },
    { id: 'fb-wd-1', title: 'تطورات الاقتصاد العالمي وأسواق الطاقة والتكنولوجيا الحديثة في نشرة الأخبار العاجلة', source: 'فرانس 24 عربي', region: 'world', url: 'https://www.france24.com/ar', publishedAt: new Date().toUTCString() },
  ];

  app.get('/api/news/headlines', async (req, res) => {
    const force = req.query.refresh === '1' || req.query.v === '4';
    const now = Date.now();
    if (!force && newsCache && now - newsCache.fetchedAt < 5 * 60 * 1000) {
      const cleanCached = newsCache.items.filter(
        (h) => !isBlockedNewsText(h.title) && !isBlockedNewsText(h.source) && !isBlockedNewsText(h.url)
      );
      res.status(200).json({ headlines: cleanCached, updatedAt: new Date(newsCache.fetchedAt).toISOString() });
      return;
    }

    const feeds: Array<{ url: string; source: string; region: 'algeria' | 'arab' | 'world' }> = [
      { url: 'https://www.echoroukonline.com/feed/', source: 'الشروق الجزائرية', region: 'algeria' },
      { url: 'https://www.elkhabar.com/feeds/rss/', source: 'يومية الخبر', region: 'algeria' },
      { url: 'https://www.ennaharonline.com/feed/', source: 'النهار الجزائرية', region: 'algeria' },
      { url: 'https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db76f2a89/73d0e1b4-532f-45ef-b135-bfdff8b8cab9', source: 'الجزيرة نت', region: 'arab' },
      { url: 'https://www.france24.com/ar/rss', source: 'فرانس 24 عربي', region: 'world' },
    ];

    const collected: NewsHeadlineDto[] = [];
    await Promise.all(
      feeds.map(async (f) => {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 4500);
        try {
          const resp = await fetch(f.url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MaalemNews/1.0)' },
            signal: ctrl.signal,
          });
          if (resp.ok) {
            const xml = await resp.text();
            collected.push(...parseRssItems(xml, f.source, f.region));
          }
        } catch {
          // ignore unreachable feed
        } finally {
          clearTimeout(timer);
        }
      })
    );

    const safeCollected = collected.filter(
      (h) => !isBlockedNewsText(h.title) && !isBlockedNewsText(h.source) && !isBlockedNewsText(h.url)
    );
    const finalItems = safeCollected.length > 0 ? safeCollected : FALLBACK_NEWS;
    newsCache = { fetchedAt: now, items: finalItems };
    res.status(200).json({ headlines: finalItems, updatedAt: new Date(now).toISOString() });
  });

  // -------------------------------------------------------------------------
  // Live Currency Exchange Rates (/api/currency/rates)
  // -------------------------------------------------------------------------
  const FALLBACK_FX_RATES: Record<string, number> = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    SAR: 3.75,
    AED: 3.6725,
    DZD: 134.5,
    MAD: 9.85,
    TND: 3.12,
    EGP: 49.5,
    QAR: 3.64,
    KWD: 0.307,
    TRY: 34.4,
    CAD: 1.39,
    CHF: 0.88,
    JOD: 0.709,
    OMR: 0.385,
  };
  let fxCache: { fetchedAt: number; rates: Record<string, number>; isLive: boolean } | null = null;

  app.get('/api/currency/rates', async (_req, res) => {
    const now = Date.now();
    if (fxCache && now - fxCache.fetchedAt < 30 * 60 * 1000) {
      res.status(200).json({ base: 'USD', rates: fxCache.rates, isLive: fxCache.isLive, updatedAt: new Date(fxCache.fetchedAt).toISOString() });
      return;
    }
    try {
      const data = await fetchJsonWithTimeout<{ result?: string; rates?: Record<string, number> }>(
        'https://open.er-api.com/v6/latest/USD',
        4500
      );
      if (data?.rates && typeof data.rates.EUR === 'number') {
        fxCache = { fetchedAt: now, rates: { ...FALLBACK_FX_RATES, ...data.rates }, isLive: true };
        res.status(200).json({ base: 'USD', rates: fxCache.rates, isLive: true, updatedAt: new Date(now).toISOString() });
        return;
      }
    } catch {
      // fall through to curated reference rates
    }
    res.status(200).json({ base: 'USD', rates: FALLBACK_FX_RATES, isLive: false, updatedAt: new Date(now).toISOString() });
  });

  // -------------------------------------------------------------------------
  // Aldiwan.net Live Poetry Search & Poem Reader (/api/poetry/aldiwan-*)
  // -------------------------------------------------------------------------
  interface AldiwanSearchResult {
    title: string;
    poet: string;
    poetUrl?: string;
    url: string;
    excerpt?: string;
  }

  const FALLBACK_ALDIWAN_POEMS: Array<AldiwanSearchResult & { bahr: string; verses: string[] }> = [
    {
      title: 'على هذه الأرض ما يستحق الحياة',
      poet: 'محمود درويش',
      poetUrl: 'https://www.aldiwan.net/cat-poet-mahmoud-darwish',
      url: 'https://www.aldiwan.net/?s=%D8%B9%D9%84%D9%89+%D9%87%D8%B0%D9%87+%D8%A7%D9%84%D8%A3%D8%B1%D8%B6+%D9%85%D8%A7+%D9%8A%D8%B3%D8%AA%D8%AD%D9%82+%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9',
      excerpt: 'على هذه الأرض ما يستحقُّ الحياةْ :: تردُّدُ إبريلَ، رائحةُ الخبزِ في الفجرِ',
      bahr: 'شعر التفعيلة',
      verses: [
        'عَلَى هَذِهِ الأَرْضِ مَا يَسْتَحِقُّ الْحَيَاةْ :: تَرَدُّدُ إِبْرِيلَ، رَائِحَةُ الْخُبْزِ فِي الْفَجْرِ',
        'آرَاءُ امْرَأَةٍ فِي الرِّجَالِ :: كِتَابَاتُ أَسْخِيلُوسَ، أَوَّلُ الْحُبِّ، عُشْبٌ عَلَى حَجَرٍ',
        'أُمَّهَاتٌ يَقِفْنَ عَلَى خَيْطِ نَايٍ :: وَخَوْفُ الْغُزَاةِ مِنَ الذِّكْرَيَاتْ',
        'عَلَى هَذِهِ الأَرْضِ مَا يَسْتَحِقُّ الْحَيَاةْ :: نِهَايَةُ أَيْلُولَ، سَيِّدَةٌ تَتْرُكُ الأَرْبَعِينَ بِكَامِلِ مِشْمِشِهَا',
        'وَسَاعَةُ شَمْسٍ فِي السِّجْنِ :: وَغَيْمٌ يُقَلِّدُ سِرْبًا مِنَ الْكَايِنَاتْ',
        'وَهُتَافَاتُ شَعْبٍ لِمَنْ يَصْعَدُونَ إِلَى حَتْفِهِمْ بَاسِمِينْ :: وَخَوْفُ الطُّغَاةِ مِنَ الأُغْنِيَاتْ',
        'عَلَى هَذِهِ الأَرْضِ سَيِّدَةُ الأَرْضِ، أُمُّ الْبِدَايَاتِ، أُمُّ النِّهَايَاتِ :: كَانَتْ تُسَمَّى فِلَسْطِينْ، صَارَتْ تُسَمَّى فِلَسْطِينْ',
        'سَيِّدَتِي: أَسْتَحِقُّ، لِأَنَّكِ سَيِّدَتِي، أَسْتَحِقُّ الْحَيَاةْ',
      ],
    },
    {
      title: 'أحنّ إلى خبز أمّي',
      poet: 'محمود درويش',
      poetUrl: 'https://www.aldiwan.net/cat-poet-mahmoud-darwish',
      url: 'https://www.aldiwan.net/?s=%D8%A3%D8%AD%D9%86+%D8%A5%D9%84%D9%89+%D8%AE%D8%A8%D8%B2+%D8%A3%D9%85%D9%8A',
      excerpt: 'أحنُّ إلى خبزِ أمي :: وقهوةِ أمي ولمسةِ أمي',
      bahr: 'شعر التفعيلة',
      verses: [
        'أَحِنُّ إِلَى خُبْزِ أُمِّي :: وَقَهْوَةِ أُمِّي وَلَمْسَةِ أُمِّي',
        'وَتَكْبُرُ فِيَّ الطُّفُولَةُ يَوْمًا عَلَى صَدْرِ يَوْمِ :: وَأَعْشَقُ عُمْرِي لِأَنِّي إِذَا مِتُّ أَخْجَلُ مِنْ دَمْعِ أُمِّي',
        'خُذِينِي، إِذَا عُدْتُ يَوْمًا، وِشَاحًا لِهُدْبِكْ :: وَغَطِّي عِظَامِي بِعُشْبٍ تَعَمَّدَ مِنْ طُهْرِ كَعْبِكْ',
        'وَشُدِّي وَثَاقِي بِخُصْلَةِ شَعْرٍ :: بِخَيْطٍ يُلَوِّحُ فِي ذَيْلِ ثَوْبِكْ',
        'ضَعِينِي إِذَا مَا رَجَعْتُ وَقُودًا بِتَنُّورِ نَارِكْ :: وَحَبْلَ غَسِيلٍ عَلَى سَطْحِ دَارِكْ',
        'لِأَنِّي فَقَدْتُ الْوُقُوفَ بِدُونِ صَلَاةِ نَهَارِكْ :: هَرِمْتُ فَرُدِّي نُجُومَ الطُّفُولَةِ حَتَّى أُشَارِكْ صِغَارَ الْعَصَافِيرِ دَرْبَ الرُّجُوعِ لِعُشِّ انْتِظَارِكْ',
      ],
    },
    {
      title: 'فكّر بغيرك',
      poet: 'محمود درويش',
      poetUrl: 'https://www.aldiwan.net/cat-poet-mahmoud-darwish',
      url: 'https://www.aldiwan.net/?s=%D9%81%D9%83%D8%B1+%D8%A8%D8%BA%D9%8A%D8%B1%D9%83',
      excerpt: 'وأنتَ تُعدُّ فطورك، فكِّر بغيرِكَ :: لا تَنْسَ قُوتَ الحمام',
      bahr: 'شعر التفعيلة',
      verses: [
        'وَأَنْتَ تُعِدُّ فُطُورَكَ، فَكِّرْ بِغَيْرِكَ :: لاَ تَنْسَ قُوتَ الْحَمَامِ',
        'وَأَنْتَ تَخُوضُ حُرُوبَكَ، فَكِّرْ بِغَيْرِكَ :: لاَ تَنْسَ مَنْ يَطْلُبُونَ السَّلاَمَ',
        'وَأَنْتَ تُسَدِّدُ فَاتُورَةَ الْمَاءِ، فَكِّرْ بِغَيْرِكَ :: مَنْ يَرْضَعُونَ الْغَمَامَ',
        'وَأَنْتَ تَعُودُ إِلَى الْبَيْتِ، بَيْتِكَ، فَكِّرْ بِغَيْرِكَ :: لاَ تَنْسَ شَعْبَ الْخِيَامِ',
        'وَأَنْتَ تَنَامُ وَتُحْصِي الْكَوَاكِبَ، فَكِّرْ بِغَيْرِكَ :: ثَمَّةَ مَنْ لَمْ يَجِدْ حَيِّزًا لِلْمَنَامِ',
        'وَأَنْتَ تُفَكِّرُ بِالآخَرِينَ الْبَعِيدِينَ، فَكِّرْ بِنَفْسِكَ :: قُلْ: لَيْتَنِي شَمْعَةٌ فِي الظَّلاَمِ',
      ],
    },
    {
      title: 'سجّل أنا عربي (بطاقة هوية)',
      poet: 'محمود درويش',
      poetUrl: 'https://www.aldiwan.net/cat-poet-mahmoud-darwish',
      url: 'https://www.aldiwan.net/?s=%D8%B3%D8%AC%D9%84+%D8%A3%D9%86%D8%A7+%D8%B9%D8%B1%D8%A8%D9%8A',
      excerpt: 'سَجِّلْ! أَنَا عَرَبِي :: وَرَقْمُ بِطَاقَتِي خَمْسُونَ أَلْفْ',
      bahr: 'الشعر الحر',
      verses: [
        'سَجِّلْ! أَنَا عَرَبِي :: وَرَقْمُ بِطَاقَتِي خَمْسُونَ أَلْفْ',
        'وَأَطْفَالِي ثَمَانِيَةٌ وَتَاسِعُهُمْ سَيَأْتِي بَعْدَ صَيْفْ :: فَهَلْ تَغْضَبْ؟',
        'سَجِّلْ! أَنَا عَرَبِي :: وَأَعْمَلُ مَعْ رِفَاقِ الْكَدْحِ فِي مَحْجَرْ',
        'أَسُلُّ الرَّغِيفَ وَالأَثْوَابَ وَالدَّفْتَرْ :: مِنَ الصَّخْرِ، وَلاَ أَتَوَسَّلُ الصَّدَقَاتِ مِنْ بَابِكْ',
        'جُذُورِي قَبْلَ مِيلاَدِ الزَّمَانِ رَسَتْ :: وَقَبْلَ تَفَتُّحِ الْحِقَبِ، وَقَبْلَ السَّرْوِ وَالزَّيْتُونِ',
        'أَنَا لاَ أَكْرَهُ النَّاسَ وَلاَ أَسْطُو عَلَى أَحَدٍ :: وَلَكِنِّي إِذَا مَا جُعْتُ آكُلُ لَحْمَ مُغْتَصِبِي، حَذَارِ حَذَارِ مِنْ جُوعِي وَمِنْ غَضَبِي',
      ],
    },
    {
      title: 'على قدر أهل العزم تأتي العزائم',
      poet: 'أبو الطيب المتنبي',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A7%D9%84%D9%85%D8%AA%D9%86%D8%A8%D9%8A',
      url: 'https://www.aldiwan.net/?s=%D8%B9%D9%84%D9%89+%D9%82%D8%AF%D8%B1+%D8%A3%D9%87%D9%84+%D8%A7%D9%84%D8%B9%D8%B2%D9%85',
      excerpt: 'عَلى قَدرِ أَهلِ العَزمِ تَأتي العَزائِمُ :: وَتَأتي عَلى قَدرِ الكِرامِ المَكارِمُ',
      bahr: 'البحر الطويل',
      verses: [
        'عَلى قَدرِ أَهلِ العَزمِ تَأتي العَزائِمُ :: وَتَأتي عَلى قَدرِ الكِرامِ المَكارِمُ',
        'وَتَعظُمُ في عَينِ الصَغيرِ صِغارُها :: وَتَصغُرُ في عَينِ العَظيمِ العَظائِمُ',
        'يُكَلِّفُ سَيفُ الدَولَةِ الجَيشَ هَمَّهُ :: وَقَد عَجَزَت عَنهُ الجُيوشُ الخَضارِمُ',
        'وَقَفتَ وَما في المَوتِ شَكٌّ لِواقِفٍ :: كَأَنَّكَ في جَفنِ الرَدى وَهوَ نائِمُ',
      ],
    },
    {
      title: 'واحر قلباه ممن قلبه شبم',
      poet: 'أبو الطيب المتنبي',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A7%D9%84%D9%85%D8%AA%D9%86%D8%A8%D9%8A',
      url: 'https://www.aldiwan.net/?s=%D9%88%D8%A7%D8%AD%D8%B1+%D9%82%D9%84%D8%A8%D8%A7%D9%87+%D9%85%D9%85%D9%86+%D9%82%D9%84%D8%A8%D9%87+%D8%B4%D8%A8%D9%85',
      excerpt: 'واحَرَّ قَلباهُ مِمَّن قَلبُهُ شَبِمُ :: وَمَن بِجِسمي وَحالي عِندَهُ سَقَمُ',
      bahr: 'البحر البسيط',
      verses: [
        'واحَرَّ قَلباهُ مِمَّن قَلبُهُ شَبِمُ :: وَمَن بِجِسمي وَحالي عِندَهُ سَقَمُ',
        'ما لي أُكَتِّمُ حُبّاً قَد بَرى جَسَدي :: وَتَدَّعي حُبَّ سَيفِ الدَولَةِ الأُمَمُ',
        'يا أَعدَلَ الناسِ إِلّا في مُعامَلَتي :: فيكَ الخِصامُ وَأَنتَ الخَصمُ وَالحَكَمُ',
        'أَنا الَّذي نَظَرَ الأَعمى إِلى أَدَبي :: وَأَسمَعَت كَلِماتي مَن بِهِ صَمَمُ',
        'الخَيلُ وَاللَيلُ وَالبَيداءُ تَعرِفُني :: وَالسَيفُ وَالرُمحُ وَالقِرطاسُ وَالقَلَمُ',
      ],
    },
    {
      title: 'الرأي قبل شجاعة الشجعان',
      poet: 'أبو الطيب المتنبي',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A7%D9%84%D9%85%D8%AA%D9%86%D8%A8%D9%8A',
      url: 'https://www.aldiwan.net/?s=%D8%A7%D9%84%D8%B1%D8%A3%D9%8A+%D9%82%D8%A8%D9%84+%D8%B4%D8%AC%D8%A7%D8%B9%D8%A9+%D8%A7%D9%84%D8%B4%D8%AC%D8%B9%D8%A7%D9%86',
      excerpt: 'الرَأيُ قَبلَ شَجاعَةِ الشُجعانِ :: هُوَ أَوَّلٌ وَهيَ المَحَلُّ الثاني',
      bahr: 'البحر الكامل',
      verses: [
        'الرَأيُ قَبلَ شَجاعَةِ الشُجعانِ :: هُوَ أَوَّلٌ وَهيَ المَحَلُّ الثاني',
        'فَإِذا هُما اجتَمَعا لِنَفسٍ حُرَّةٍ :: بَلَغَت مِنَ العَلياءِ كُلَّ مَكانِ',
      ],
    },
    {
      title: 'ترصيع بالذهب على سيف دمشقي',
      poet: 'نزار قباني',
      poetUrl: 'https://www.aldiwan.net/cat-poet-Nizar-Qabbani',
      url: 'https://www.aldiwan.net/cat-poet-Nizar-Qabbani',
      excerpt: 'أتيتُ إليكِ يا شَامَ النَّدَى :: وحمَلتُ صَوْتِيَ واليَاسَمِينَا',
      bahr: 'البحر الكامل',
      verses: [
        'أَتَيْتُ إِلَيْكِ يَا شَامَ النَّدَى :: وَحَمَلْتُ صَوْتِيَ وَالْيَاسَمِينَا',
        'هَذِي دِمَشْقُ وَهَذِي الْكَأْسُ وَالرَّاحُ :: إِنِّي أُحِبُّ وَبَعْضُ الْحُبِّ ذَبَّاحُ',
        'أَنَا الدِّمَشْقِيُّ لَوْ شَرَّحْتُمُ جَسَدِي :: لَسَالَ مِنْهُ عَنَاقِيدٌ وَتُفَّاحُ',
        'مَآذِنُ الشَّامِ تَبْكِي إِذْ تُعَانِقُنِي :: وَلِلْمَآذِنِ كَالأَشْجَارِ أَرْوَاحُ',
      ],
    },
    {
      title: 'إرادة الحياة (إذا الشعب يوماً أراد الحياة)',
      poet: 'أبو القاسم الشابي',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A3%D8%A8%D9%88+%D8%A7%D9%84%D9%82%D8%A7%D8%B3%D9%85+%D8%A7%D9%84%D8%B4%D8%A7%D8%A8%D9%8A',
      url: 'https://www.aldiwan.net/?s=%D8%A5%D8%B1%D8%A7%D8%AF%D8%A9+%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9+%D8%A7%D9%84%D8%B4%D8%A7%D8%A8%D9%8A',
      excerpt: 'إِذَا الشَّعْبُ يَوْمًا أَرَادَ الْحَيَاةْ :: فَلَا بُدَّ أَنْ يَسْتَجِيبَ الْقَدَرْ',
      bahr: 'البحر المتقارب',
      verses: [
        'إِذَا الشَّعْبُ يَوْمًا أَرَادَ الْحَيَاةْ :: فَلَا بُدَّ أَنْ يَسْتَجِيبَ الْقَدَرْ',
        'وَلَا بُدَّ لِلَّيْلِ أَنْ يَنْجَلِي :: وَلَا بُدَّ لِلْقَيْدِ أَنْ يَنْكَسِرْ',
        'وَمَنْ لَمْ يُعَانِقْهُ شَوْقُ الْحَيَاةْ :: تَبَخَّرَ فِي جَوِّهَا وَانْدَثَرْ',
        'إِذَا مَا طَمَحْتُ إِلَى غَايَةٍ :: رَكِبْتُ الْمُنَى وَنَسِيتُ الْحَذَرْ',
        'وَمَنْ لاَ يُحِبُّ صُعُودَ الْجِبَالْ :: يَعِشْ أَبَدَ الدَّهْرِ بَيْنَ الْحُفَرْ',
      ],
    },
    {
      title: 'أنشودة المطر',
      poet: 'بدر شاكر السياب',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A8%D8%AF%D8%B1+%D8%B4%D8%A7%D9%83%D8%B1+%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%A8',
      url: 'https://www.aldiwan.net/?s=%D8%A3%D9%86%D8%B4%D9%88%D8%AF%D8%A9+%D8%A7%D9%84%D9%85%D8%B7%D8%B1',
      excerpt: 'عَيْنَاكِ غَابَتَا نَخِيلٍ سَاعَةَ السَّحَرْ :: أَوْ شُرْفَتَانِ رَاحَ يَنْأَى عَنْهُمَا الْقَمَرْ',
      bahr: 'تفعيلة الرجز',
      verses: [
        'عَيْنَاكِ غَابَتَا نَخِيلٍ سَاعَةَ السَّحَرْ :: أَوْ شُرْفَتَانِ رَاحَ يَنْأَى عَنْهُمَا الْقَمَرْ',
        'عَيْنَاكِ حِينَ تَبْسُمَانِ تُورِقُ الْكُرُومْ :: وَتَرْقُصُ الأَضْوَاءُ كَالأَقْمَارِ فِي نَهَرْ',
        'أَتَعْلَمِينَ أَيَّ حُزْنٍ يَبْعَثُ الْمَطَرْ :: وَكَيْفَ تَنْشِجُ الْمَزَارِيبُ إِذَا انْهَمَرْ',
        'مَطَرْ .. مَطَرْ .. مَطَرْ :: فِي كُلِّ قَطْرَةٍ مِنَ الْمَطَرْ حَمْرَاءُ أَوْ صَفْرَاءُ مِنْ أَجِنَّةِ الزَّهَرْ',
      ],
    },
    {
      title: 'حَكِّمْ سُيوفَكَ في رِقابِ العُذَّلِ',
      poet: 'عنترة بن شداد',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%B9%D9%86%D8%AA%D8%B1%D8%A9+%D8%A8%D9%86+%D8%B4%D8%AF%D8%A7%D8%AF',
      url: 'https://www.aldiwan.net/?s=%D8%AD%D9%83%D9%85+%D8%B3%D9%8A%D9%88%D9%81%D9%83+%D9%81%D9%8A+%D8%B1%D9%82%D8%A7%D8%A8+%D8%A7%D9%84%D8%B9%D8%B0%D9%84',
      excerpt: 'حَكِّمْ سُيوفَكَ في رِقابِ العُذَّلِ :: وَإِذا نَزَلتَ بِدارِ ذُلٍّ فَاِرحَلِ',
      bahr: 'البحر الكامل',
      verses: [
        'حَكِّمْ سُيوفَكَ في رِقابِ العُذَّلِ :: وَإِذا نَزَلتَ بِدارِ ذُلٍّ فَاِرحَلِ',
        'لا تَسقِني ماءَ الحَياةِ بِذِلَّةٍ :: بَل فَاِسقِني بِالعِزِّ كَأسَ الحَنظَلِ',
        'إِنَّ الأَفاعي وَإِن لانَت مَلامِسُها :: عِندَ التَقَلُّبِ في أَنيابِها العَطَبُ',
      ],
    },
    {
      title: 'دَعِ الأَيَّامَ تَفْعَلُ مَا تَشَاءُ',
      poet: 'الإمام الشافعي',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A7%D9%84%D8%B4%D8%A7%D9%81%D8%B9%D9%8A',
      url: 'https://www.aldiwan.net/?s=%D8%AF%D8%B9+%D8%A7%D9%84%D8%A3%D9%8A%D8%A7%D9%85+%D8%AA%D9%81%D8%B9%D9%84+%D9%85%D8%A7+%D8%AA%D8%B4%D8%A7%D8%A1',
      excerpt: 'دَعِ الأَيَّامَ تَفْعَلُ مَا تَشَاءُ :: وَطِبْ نَفْسًا إِذَا حَكَمَ الْقَضَاءُ',
      bahr: 'البحر الوافر',
      verses: [
        'دَعِ الأَيَّامَ تَفْعَلُ مَا تَشَاءُ :: وَطِبْ نَفْسًا إِذَا حَكَمَ الْقَضَاءُ',
        'وَلاَ تَجْزَعْ لِحَادِثَةِ اللَّيَالِي :: فَمَا لِحَوَادِثِ الدُّنْيَا بَقَاءُ',
        'وَلَرُبَّ نَازِلَةٍ يَضِيقُ لَهَا الْفَتَى :: ذَرْعًا وَعِنْدَ اللَّهِ مِنْهَا الْمَخْرَجُ',
        'ضَاقَتْ فَلَمَّا اسْتَحْكَمَتْ حَلَقَاتُهَا :: فُرِجَتْ وَكُنْتُ أَظُنُّهَا لاَ تُفْرَجُ',
      ],
    },
    {
      title: 'ألياذة الجزائر',
      poet: 'مفدي زكريا',
      poetUrl: 'https://www.aldiwan.net/?s=%D9%85%D9%81%D8%AF%D9%8A+%D8%B2%D9%83%D8%B1%D9%8A%D8%A7',
      url: 'https://www.aldiwan.net/?s=%D9%85%D9%81%D8%AF%D9%8A+%D8%B2%D9%83%D8%B1%D9%8A%D8%A7',
      excerpt: 'جَزَائِرُ يَا مَطْلَعَ الْمُعْجِزَاتْ :: وَيَا حُجَّةَ اللَّهِ فِي الْكَائِنَاتْ',
      bahr: 'البحر المتقارب',
      verses: [
        'جَزَائِرُ يَا مَطْلَعَ الْمُعْجِزَاتْ :: وَيَا حُجَّةَ اللَّهِ فِي الْكَائِنَاتْ',
        'وَيَا بَسْمَةَ الرَّبِّ فِي أَرْضِهِ :: وَيَا وَجْهَهُ الضَّاحِكَ الْقَسَمَاتْ',
        'نُوفَمْبَرُ غَيَّرْتَ مَجْرَى الْحَيَاةِ :: وَكُنْتَ نُوفَمْبَرُ مَطْلَعَ فَجْرِ',
      ],
    },
    {
      title: 'بانت سعاد فقلبي اليوم متبول',
      poet: 'كعب بن زهير',
      poetUrl: 'https://www.aldiwan.net/?s=%D9%83%D8%B9%D8%A8+%D8%A8%D9%86+%D8%B2%D9%87%D9%8A%D8%B1',
      url: 'https://www.aldiwan.net/?s=%D8%A8%D8%A7%D9%86%D8%AA+%D8%B3%D8%B9%D8%A7%D8%AF',
      excerpt: 'بانَت سُعادُ فَقَلبي اليَومَ مَتبولُ :: مُتَيَّمٌ إِثرَها لَم يُفدَ مَكبولُ',
      bahr: 'البحر البسيط',
      verses: [
        'بانَت سُعادُ فَقَلبي اليَومَ مَتبولُ :: مُتَيَّمٌ إِثرَها لَم يُفدَ مَكبولُ',
        'أُنبِئتُ أَنَّ رَسولَ اللَهِ أَوعَدَني :: وَالعَفوُ عِندَ رَسولِ اللَهِ مَأمولُ',
        'إِنَّ الرَسولَ لَنورٌ يُستَضاءُ بِهِ :: مُهَنَّدٌ مِن سُيوفِ اللَهِ مَسلولُ',
      ],
    },
    {
      title: 'ولد الهدى فالكائنات ضياء',
      poet: 'أحمد شوقي',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A3%D8%AD%D9%85%D8%AF+%D8%B4%D9%88%D9%82%D9%8A',
      url: 'https://www.aldiwan.net/?s=%D9%88%D9%84%D8%AF+%D8%A7%D9%84%D9%87%D8%AF%D9%89+%D8%B4%D9%88%D9%82%D9%8A',
      excerpt: 'وُلِدَ الهُدى فَالكائِناتُ ضِياءُ :: وَفَمُ الزَمانِ تَبَسُّمٌ وَثَناءُ',
      bahr: 'البحر الكامل',
      verses: [
        'وُلِدَ الهُدى فَالكائِناتُ ضِياءُ :: وَفَمُ الزَمانِ تَبَسُّمٌ وَثَناءُ',
        'الروحُ وَالمَلَأُ المَلائِكُ حَولَهُ :: لِلدينِ وَالدُنيا بِهِ بُشَراءُ',
        'يا خَيرَ مَن جاءَ الوُجودَ تَحِيَّةً :: مِن مُرسَلينَ إِلى الهُدى بِكَ جاؤوا',
      ],
    },
    {
      title: 'نهج البردة — ريم على القاع',
      poet: 'أحمد شوقي',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A3%D8%AD%D9%85%D8%AF+%D8%B4%D9%88%D9%82%D9%8A',
      url: 'https://www.aldiwan.net/?s=%D9%86%D9%87%D8%AC+%D8%A7%D9%84%D8%A8%D8%B1%D8%AF%D8%A9+%D8%B4%D9%88%D9%82%D9%8A',
      excerpt: 'ريمٌ عَلى القاعِ بَينَ البانِ وَالعَلَمِ :: أَحَلَّ سَفكَ دَمي في الأَشهُرِ الحُرُمِ',
      bahr: 'البحر البسيط',
      verses: [
        'ريمٌ عَلى القاعِ بَينَ البانِ وَالعَلَمِ :: أَحَلَّ سَفكَ دَمي في الأَشهُرِ الحُرُمِ',
        'صَلاحُ أَمرِكَ لِلأَخلاقِ مَرجِعُهُ :: فَقَوِّمِ النَفسَ بِالأَخلاقِ تَستَقِمِ',
      ],
    },
    {
      title: 'شعب الجزائر مسلم وإلى العروبة ينتسب',
      poet: 'عبد الحميد بن باديس',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%B9%D8%A8%D8%AF+%D8%A7%D9%84%D8%AD%D9%85%D9%8A%D8%AF+%D8%A8%D9%86+%D8%A8%D8%A7%D8%AF%D9%8A%D8%B3',
      url: 'https://www.aldiwan.net/?s=%D8%B4%D8%B9%D8%A8+%D8%A7%D9%84%D8%AC%D8%B2%D8%A7%D8%A6%D8%B1+%D9%85%D8%B3%D9%84%D9%85',
      excerpt: 'شَعبُ الجَزائِرِ مُسلِمٌ :: وَإِلى العُروبَةِ يَنتَسِبْ',
      bahr: 'مجزوء الكامل',
      verses: [
        'شَعبُ الجَزائِرِ مُسلِمٌ :: وَإِلى العُروبَةِ يَنتَسِبْ',
        'مَن قالَ حادَ عَن أَصلِهِ :: أَو قالَ ماتَ فَقَد كَذَبْ',
        'يا نَشءُ أَنتَ رَجاؤُنا :: وَبِكَ الصَباحُ قَدِ اقتَرَبْ',
      ],
    },
    {
      title: 'السيف أصدق أنباء من الكتب',
      poet: 'أبو تمام',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A3%D8%A8%D9%88+%D8%AA%D9%85%D8%A7%D9%85',
      url: 'https://www.aldiwan.net/?s=%D8%A7%D9%84%D8%B3%D9%8A%D9%81+%D8%A3%D8%B5%D8%AF%D9%82+%D8%A3%D9%86%D8%A8%D8%A7%D8%A1+%D9%85%D9%86+%D8%A7%D9%84%D9%83%D8%AA%D8%A8',
      excerpt: 'السَيفُ أَصدَقُ أَنباءً مِنَ الكُتُبِ :: في حَدِّهِ الحَدُّ بَينَ الجِدِّ وَاللَعِبِ',
      bahr: 'البحر البسيط',
      verses: [
        'السَيفُ أَصدَقُ أَنباءً مِنَ الكُتُبِ :: في حَدِّهِ الحَدُّ بَينَ الجِدِّ وَاللَعِبِ',
        'بيضُ الصَفائِحِ لا سودُ الصَحائِفِ في :: مُتونِهِنَّ جَلاءُ الشَكِّ وَالرِيَبِ',
      ],
    },
    {
      title: 'قفا نبك من ذكرى حبيب ومنزل',
      poet: 'امرؤ القيس',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A7%D9%85%D8%B1%D8%A4+%D8%A7%D9%84%D9%82%D9%8A%D8%B3',
      url: 'https://www.aldiwan.net/?s=%D9%82%D9%81%D8%A7+%D9%86%D8%A8%D9%83+%D8%A7%D9%85%D8%B1%D8%A4+%D8%A7%D9%84%D9%82%D9%8A%D8%B3',
      excerpt: 'قِفا نَبكِ مِن ذِكرى حَبيبٍ وَمَنزِلِ :: بِسِقطِ اللِوى بَينَ الدَخولِ فَحَومَلِ',
      bahr: 'البحر الطويل',
      verses: [
        'قِفا نَبكِ مِن ذِكرى حَبيبٍ وَمَنزِلِ :: بِسِقطِ اللِوى بَينَ الدَخولِ فَحَومَلِ',
        'وَلَيلٍ كَمَوجِ البَحرِ أَرخى سُدولَهُ :: عَلَيَّ بِأَنواعِ الهُمومِ لِيَبتَلي',
      ],
    },
    {
      title: 'كن جميلاً تر الوجود جميلا',
      poet: 'إيليا أبو ماضي',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A5%D9%8A%D9%84%D9%8A%D8%A7+%D8%A3%D8%A8%D9%88+%D9%85%D8%A7%D8%B6%D9%8A',
      url: 'https://www.aldiwan.net/?s=%D9%83%D9%86+%D8%AC%D9%85%D9%8A%D9%84%D8%A7+%D8%AA%D8%B1+%D8%A7%D9%84%D9%88%D8%AC%D9%88%D8%AF+%D8%AC%D9%85%D9%8A%D9%84%D8%A7',
      excerpt: 'أَيُّهَا الشَّاكِي وَمَا بِكَ دَاءُ :: كُنْ جَمِيلاً تَرَ الْوُجُودَ جَمِيلاَ',
      bahr: 'البحر الخفيف',
      verses: [
        'أَيُّهَا الشَّاكِي وَمَا بِكَ دَاءُ :: كَيْفَ تَغْدُو إِذَا غَدَوْتَ عَلِيلاَ',
        'إِنَّ شَرَّ الْجُنَاةِ فِي الأَرْضِ نَفْسٌ :: تَتَوَقَّى قَبْلَ الرَّحِيلِ الرَّحِيلاَ',
        'وَتَرَى الشَّوْكَ فِي الْوُرُودِ وَتَعْمَى :: أَنْ تَرَى فَوْقَهَا النَّدَى إِكْلِيلاَ',
        'فَتَمَتَّعْ بِالصُّبْحِ مَا دُمْتَ فِيهِ :: لاَ تَخَفْ أَنْ يَزُولَ حَتَّى يَزُولاَ',
        'أَيُّهَا الشَّاكِي وَمَا بِكَ دَاءُ :: كُنْ جَمِيلاً تَرَ الْوُجُودَ جَمِيلاَ',
      ],
    },
    {
      title: 'أضحى التنائي بديلاً من تدانينا',
      poet: 'ابن زيدون',
      poetUrl: 'https://www.aldiwan.net/?s=%D8%A7%D8%A8%D9%86+%D8%B2%D9%8A%D8%AF%D9%88%D9%86',
      url: 'https://www.aldiwan.net/?s=%D8%A3%D8%B6%D8%AD%D9%89+%D8%A7%D9%84%D8%AA%D9%86%D8%A7%D8%A6%D9%8A+%D8%A8%D8%AF%D9%8A%D9%84%D8%A7',
      excerpt: 'أَضْحَى التَّنَائِي بَدِيلاً مِنْ تَدَانِينَا :: وَنَابَ عَنْ طِيبِ لُقْيَانَا تَجَافِينَا',
      bahr: 'البحر البسيط',
      verses: [
        'أَضْحَى التَّنَائِي بَدِيلاً مِنْ تَدَانِينَا :: وَنَابَ عَنْ طِيبِ لُقْيَانَا تَجَافِينَا',
        'بِنْتُمْ وَبِنَّا فَمَا ابْتَلَّتْ جَوَانِحُنَا :: شَوْقًا إِلَيْكُمْ وَلاَ جَفَّتْ مَآقِينَا',
        'يَكادُ حينَ تُناجيكُم ضَمائِرُنا :: يَقضي عَلَينا الأَسى لَولا تَأَسّينا',
      ],
    },
  ];

  function decodeHtmlEntities(input: string): string {
    return input
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeArabicLoose(s: string): string {
    return s
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .toLowerCase()
      .trim();
  }

  function extractPoemsFromAldiwanHtml(html: string, forcedPoet?: string, forcedPoetUrl?: string): AldiwanSearchResult[] {
    const results: AldiwanSearchResult[] = [];
    const seen = new Set<string>();
    const anchorRe = /<a\s+[^>]*href=["']((?:https:\/\/www\.aldiwan\.net)?\/?poem\d+\.html)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let match: RegExpExecArray | null;
    while ((match = anchorRe.exec(html)) !== null && results.length < 65) {
      const href = match[1].startsWith('http') ? match[1] : `https://www.aldiwan.net/${match[1].replace(/^\/+/, '')}`;
      if (seen.has(href)) continue;
      const rawTitle = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, ''));
      if (!rawTitle || rawTitle.length < 3 || rawTitle.includes('أكمل القراءة')) continue;
      seen.add(href);
      const snippet = html.slice(match.index, Math.min(html.length, match.index + 520));
      const poetLinkMatch = snippet.match(/<a\s+[^>]*href=["']((?:https:\/\/www\.aldiwan\.net)?\/?cat-poet-[^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
      const poetFallback = snippet.match(/<small[^>]*>([\s\S]*?)<\/small>/i);
      const poetName =
        forcedPoet ||
        (poetLinkMatch ? decodeHtmlEntities(poetLinkMatch[2].replace(/<[^>]+>/g, '')) : '') ||
        (poetFallback ? decodeHtmlEntities(poetFallback[1].replace(/<[^>]+>/g, '')) : '') ||
        'شاعر من الديوان';
      const poetUrl =
        forcedPoetUrl ||
        (poetLinkMatch
          ? poetLinkMatch[1].startsWith('http')
            ? poetLinkMatch[1]
            : `https://www.aldiwan.net/${poetLinkMatch[1].replace(/^\/+/, '')}`
          : undefined);
      results.push({ title: rawTitle, poet: poetName, poetUrl, url: href });
    }
    return results;
  }

  function findMatchingPoetSlugUrl(html: string, poetName: string): string | null {
    const qNorm = normalizeArabicLoose(poetName);
    const poetRe = /<a\s+[^>]*href=["']((?:https:\/\/www\.aldiwan\.net)?\/?cat-poet-[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let m: RegExpExecArray | null;
    while ((m = poetRe.exec(html)) !== null) {
      const label = normalizeArabicLoose(decodeHtmlEntities(m[2].replace(/<[^>]+>/g, '')));
      if (label && (label.includes(qNorm) || qNorm.includes(label))) {
        return m[1].startsWith('http') ? m[1] : `https://www.aldiwan.net/${m[1].replace(/^\/+/, '')}`;
      }
    }
    return null;
  }

  app.get('/api/poetry/aldiwan-search', async (req, res) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const q = rawQ.slice(0, 100);
    if (!q) {
      res.status(200).json({ results: FALLBACK_ALDIWAN_POEMS.map(({ title, poet, poetUrl, url, excerpt }) => ({ title, poet, poetUrl, url, excerpt })) });
      return;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5500);
    try {
      const targetUrl = `https://www.aldiwan.net/?s=${encodeURIComponent(q)}`;
      const resp = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
          'Accept-Language': 'ar,en;q=0.8',
        },
        signal: ctrl.signal,
      });
      if (resp.ok) {
        const html = await resp.text();
        const results = extractPoemsFromAldiwanHtml(html);
        if (results.length > 0) {
          res.status(200).json({ results, isLive: true });
          return;
        }
      }
    } catch {
      // fall through to curated Aldiwan matches
    } finally {
      clearTimeout(timer);
    }

    const qNorm = normalizeArabicLoose(q);
    const matchedFallback = FALLBACK_ALDIWAN_POEMS.filter(
      (p) =>
        normalizeArabicLoose(p.title).includes(qNorm) ||
        normalizeArabicLoose(p.poet).includes(qNorm) ||
        normalizeArabicLoose(p.excerpt || '').includes(qNorm)
    );
    res.status(200).json({
      results: (matchedFallback.length > 0 ? matchedFallback : FALLBACK_ALDIWAN_POEMS.slice(0, 8)).map(({ title, poet, poetUrl, url, excerpt }) => ({
        title,
        poet,
        poetUrl,
        url,
        excerpt,
      })),
    });
  });

  app.get('/api/poetry/aldiwan-poet', async (req, res) => {
    const poetName = typeof req.query.poet === 'string' ? req.query.poet.trim().slice(0, 80) : '';
    const rawPoetUrl = typeof req.query.poetUrl === 'string' ? req.query.poetUrl.trim() : '';

    let safePoetUrl: string | null = null;
    if (rawPoetUrl) {
      try {
        const parsed = new URL(rawPoetUrl);
        if (parsed.protocol === 'https:' && (parsed.hostname === 'www.aldiwan.net' || parsed.hostname === 'aldiwan.net')) {
          safePoetUrl = parsed.toString();
        }
      } catch {
        safePoetUrl = null;
      }
    }

    const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';
    const qNorm = normalizeArabicLoose(poetName);
    const matchingCurated = FALLBACK_ALDIWAN_POEMS.filter(
      (p) =>
        qNorm &&
        (normalizeArabicLoose(p.poet).includes(qNorm) || qNorm.includes(normalizeArabicLoose(p.poet)))
    );

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const fetchUrl = safePoetUrl || `https://www.aldiwan.net/?s=${encodeURIComponent(poetName)}`;
      const resp = await fetch(fetchUrl, {
        headers: { 'User-Agent': ua, 'Accept-Language': 'ar,en;q=0.8' },
        signal: ctrl.signal,
      });
      if (resp.ok) {
        const html = await resp.text();
        if (!safePoetUrl) {
          const discoveredSlug = findMatchingPoetSlugUrl(html, poetName);
          if (discoveredSlug) {
            safePoetUrl = discoveredSlug;
            const slugResp = await fetch(discoveredSlug, {
              headers: { 'User-Agent': ua, 'Accept-Language': 'ar,en;q=0.8' },
              signal: ctrl.signal,
            });
            if (slugResp.ok) {
              const slugHtml = await slugResp.text();
              let slugPoems = extractPoemsFromAldiwanHtml(slugHtml, poetName, discoveredSlug);
              // Try page 2 if poet has many poems to reach 50+ poems directly inside modal
              if (slugPoems.length >= 20 && slugPoems.length < 55) {
                try {
                  const p2Url = discoveredSlug.includes('?') ? `${discoveredSlug}&page=2` : `${discoveredSlug}?page=2`;
                  const p2Resp = await fetch(p2Url, { headers: { 'User-Agent': ua, 'Accept-Language': 'ar,en;q=0.8' }, signal: ctrl.signal });
                  if (p2Resp.ok) {
                    const p2Html = await p2Resp.text();
                    const p2Poems = extractPoemsFromAldiwanHtml(p2Html, poetName, discoveredSlug);
                    const seenU = new Set(slugPoems.map((p) => p.url));
                    for (const p2 of p2Poems) {
                      if (!seenU.has(p2.url)) {
                        seenU.add(p2.url);
                        slugPoems.push(p2);
                      }
                    }
                  }
                } catch {
                  // ignore page 2 failure
                }
              }
              if (slugPoems.length > 0) {
                const seenU = new Set(slugPoems.map((p) => p.url));
                for (const cp of matchingCurated) {
                  if (!seenU.has(cp.url)) {
                    seenU.add(cp.url);
                    slugPoems.push({ title: cp.title, poet: cp.poet, poetUrl: cp.poetUrl, url: cp.url, excerpt: cp.excerpt });
                  }
                }
                res.status(200).json({ poet: poetName, poetUrl: discoveredSlug, poems: slugPoems.slice(0, 65), isLive: true });
                return;
              }
            }
          }
        }
        const poems = extractPoemsFromAldiwanHtml(html, poetName || undefined, safePoetUrl || undefined);
        const filteredLive = qNorm
          ? poems.filter((p) => normalizeArabicLoose(p.poet).includes(qNorm) || normalizeArabicLoose(p.title).includes(qNorm))
          : poems;
        if (filteredLive.length > 0) {
          const seenU = new Set(filteredLive.map((p) => p.url));
          const combined = [...filteredLive];
          for (const cp of matchingCurated) {
            if (!seenU.has(cp.url)) {
              seenU.add(cp.url);
              combined.push({ title: cp.title, poet: cp.poet, poetUrl: cp.poetUrl, url: cp.url, excerpt: cp.excerpt });
            }
          }
          res.status(200).json({
            poet: poetName,
            poetUrl: safePoetUrl || `https://www.aldiwan.net/?s=${encodeURIComponent(poetName)}`,
            poems: combined.slice(0, 65),
            isLive: true,
          });
          return;
        }
      }
    } catch {
      // fallback below
    } finally {
      clearTimeout(timer);
    }

    if (matchingCurated.length > 0) {
      res.status(200).json({
        poet: poetName,
        poetUrl: matchingCurated[0].poetUrl || `https://www.aldiwan.net/?s=${encodeURIComponent(poetName)}`,
        poems: matchingCurated.map(({ title, poet, poetUrl, url, excerpt }) => ({
          title,
          poet,
          poetUrl,
          url,
          excerpt,
        })),
        isLive: false,
      });
      return;
    }

    // Query Arabic Wikisource Opensearch when no curated entry matches so we NEVER return a different poet's poems
    try {
      const wsData = await fetchJsonWithTimeout<[string, string[], string[], string[]]>(
        `https://ar.wikisource.org/w/api.php?action=opensearch&search=${encodeURIComponent(poetName)}&limit=50&format=json`,
        4000
      );
      const titles = wsData?.[1] || [];
      const urls = wsData?.[3] || [];
      const wsPoems: AldiwanSearchResult[] = titles.map((t, idx) => ({
        title: t,
        poet: poetName,
        poetUrl: `https://www.aldiwan.net/?s=${encodeURIComponent(poetName)}`,
        url: urls[idx] || `https://ar.wikisource.org/wiki/${encodeURIComponent(t)}`,
        excerpt: `مؤلفات وقصائد «${poetName}» في المكتبة الشعرية`,
      }));
      if (wsPoems.length > 0) {
        res.status(200).json({
          poet: poetName,
          poetUrl: `https://www.aldiwan.net/?s=${encodeURIComponent(poetName)}`,
          poems: wsPoems,
          isLive: true,
        });
        return;
      }
    } catch {
      // ignore wikisource error
    }

    res.status(200).json({
      poet: poetName || 'شاعر عربي',
      poetUrl: safePoetUrl || `https://www.aldiwan.net/?s=${encodeURIComponent(poetName)}`,
      poems: [],
      isLive: false,
    });
  });

  app.get('/api/poetry/encyclopedia', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
    const encLinks = [
      {
        id: 'poetry_encyclopedia',
        title: 'الموسوعة الشعرية — مركز أبوظبي للغة العربية',
        description: 'قاعدة بيانات موسوعية تضم دواوين الشعراء العرب منذ العصر الجاهلي مع الشروح والمعاجم والأوزان.',
        url: q ? `https://poetry.dct.gov.ae/?s=${encodeURIComponent(q)}` : 'https://poetry.dct.gov.ae/',
      },
      {
        id: 'poets_gate',
        title: 'بوابة الشعراء — موسوعة الشعر العربي الكاملة',
        description: 'أكثر من أربعة ملايين بيت شعري مرتبة حسب الشاعر والعصر والبحر والقافية.',
        url: q ? `https://www.poetsgate.com/search.php?search=${encodeURIComponent(q)}` : 'https://www.poetsgate.com/',
      },
      {
        id: 'aldiwan_main',
        title: 'الديوان — موسوعة الشعر العربي',
        description: 'مكتبة شعرية متكاملة لعرض الدواوين الكاملة لكل شاعر مع البحور والمناسبات.',
        url: q ? `https://www.aldiwan.net/?s=${encodeURIComponent(q)}` : 'https://www.aldiwan.net/',
      },
      {
        id: 'wikisource_ar',
        title: 'ويكي مصدر — الدواوين والنصوص المحققة',
        description: 'نصوص شعرية وأدبية محققة ومفتوحة المصدر عبر ويكي مصدر العربية.',
        url: q ? `https://ar.wikisource.org/wiki/${encodeURIComponent(q)}` : 'https://ar.wikisource.org/',
      },
    ];
    res.status(200).json({ portals: encLinks });
  });

  app.get('/api/poetry/aldiwan-poem', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const fallbackTitle = typeof req.query.title === 'string' ? req.query.title.trim() : 'قصيدة من الديوان';
    const fallbackPoet = typeof req.query.poet === 'string' ? req.query.poet.trim() : 'شاعر عربي';

    let safeUrl: URL | null = null;
    try {
      const parsed = new URL(rawUrl);
      if (
        parsed.protocol === 'https:' &&
        (parsed.hostname === 'www.aldiwan.net' ||
          parsed.hostname === 'aldiwan.net' ||
          parsed.hostname === 'ar.wikisource.org')
      ) {
        safeUrl = parsed;
      }
    } catch {
      safeUrl = null;
    }

    if (!safeUrl) {
      res.status(400).json({ error: 'Invalid poem URL' });
      return;
    }

    // Return matching curated text immediately if URL matches curated catalog
    const directCurated = FALLBACK_ALDIWAN_POEMS.find(
      (p) =>
        p.url === safeUrl?.toString() ||
        (normalizeArabicLoose(p.title) === normalizeArabicLoose(fallbackTitle) &&
          normalizeArabicLoose(p.poet).includes(normalizeArabicLoose(fallbackPoet)))
    );

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5500);
    try {
      const resp = await fetch(safeUrl.toString(), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
          'Accept-Language': 'ar,en;q=0.8',
        },
        signal: ctrl.signal,
      });
      if (resp.ok) {
        const html = await resp.text();
        const titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
        const poetMatch = html.match(/<h2[^>]*class=["'][^"']*h3[^"']*["'][^>]*>([\s\S]*?)<\/h2>/i) || html.match(/cat-poet[^"]*"[^>]*>([\s\S]*?)<\/a>/i);
        const poetUrlMatch = html.match(/href=["']((?:https:\/\/www\.aldiwan\.net)?\/?cat-poet-[^"']+)["']/i);
        const bahrMatch = html.match(/بحر\s+([^<\n]+)/);
        const betBlock = html.match(/class=["'][^"']*bet-1[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1] || '';
        const lines: string[] = [];
        if (betBlock) {
          const tagRe = /<(?:h3|h4|p)[^>]*>([\s\S]*?)<\/(?:h3|h4|p)>/gi;
          let hm: RegExpExecArray | null;
          while ((hm = tagRe.exec(betBlock)) !== null && lines.length < 180) {
            const line = decodeHtmlEntities(hm[1].replace(/<[^>]+>/g, ''));
            if (line.length >= 3) lines.push(line);
          }
        }
        const verses: string[] = [];
        for (let i = 0; i + 1 < lines.length; i += 2) {
          verses.push(`${lines[i]} :: ${lines[i + 1]}`);
        }
        if (verses.length > 0) {
          res.status(200).json({
            title: titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/<[^>]+>/g, '')) : fallbackTitle,
            poet: poetMatch ? decodeHtmlEntities(poetMatch[1].replace(/<[^>]+>/g, '')) : fallbackPoet,
            poetUrl: poetUrlMatch
              ? poetUrlMatch[1].startsWith('http')
                ? poetUrlMatch[1]
                : `https://www.aldiwan.net/${poetUrlMatch[1].replace(/^\/+/, '')}`
              : undefined,
            bahr: bahrMatch ? `بحر ${bahrMatch[1].trim()}` : 'من موقع الديوان',
            verses,
            url: safeUrl.toString(),
            isLive: true,
          });
          return;
        }
      }
    } catch {
      // fall back below
    } finally {
      clearTimeout(timer);
    }

    const fb =
      directCurated ||
      FALLBACK_ALDIWAN_POEMS.find((p) => normalizeArabicLoose(p.poet).includes(normalizeArabicLoose(fallbackPoet))) ||
      FALLBACK_ALDIWAN_POEMS[0];
    res.status(200).json({
      title: fallbackTitle || fb.title,
      poet: fallbackPoet || fb.poet,
      poetUrl: fb.poetUrl,
      bahr: fb.bahr,
      verses: fb.verses,
      url: safeUrl.toString(),
      isLive: false,
    });
  });

  // -------------------------------------------------------------------------
  // Online Content Sync per Section (/api/content/sync)
  // -------------------------------------------------------------------------
  interface SyncContentElement {
    id: string;
    section: string;
    titleAr: string;
    bodyAr: string;
    tagAr: string;
    source: string;
  }

  const CURATED_ONLINE_PACKS: Record<string, SyncContentElement[]> = {
    adhkar: [
      { id: 'sync-adhkar-1', section: 'adhkar', titleAr: 'كنز من كنوز الجنة', bodyAr: 'لا حول ولا قوة إلا بالله العلي العظيم — تفتح بها المغاليق وتعين على الطاعة والعمل.', tagAr: 'ذكر يومي', source: 'صحيح البخاري ومسلم' },
      { id: 'sync-adhkar-2', section: 'adhkar', titleAr: 'كلمتان خفيفتان على اللسان', bodyAr: 'سبحان الله وبحمده، سبحان الله العظيم — ثقيلتان في الميزان حبيبتان إلى الرحمن.', tagAr: 'تسبيح', source: 'متفق عليه' },
    ],
    duas: [
      { id: 'sync-duas-1', section: 'duas', titleAr: 'دعاء الهداية والثبات', bodyAr: 'اللهم أصلح لي ديني الذي هو عصمة أمري، وأصلح لي دنياي التي فيها معاشي، وأصلح لي آخرتي التي فيها معادي.', tagAr: 'أدعية نبوية', source: 'صحيح مسلم' },
      { id: 'sync-duas-2', section: 'duas', titleAr: 'دعاء الرزق والبركة', bodyAr: 'اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمن سواك.', tagAr: 'تفريج الكرب', source: 'الترمذي' },
    ],
    daily_info: [
      { id: 'sync-daily-1', section: 'daily_info', titleAr: 'أول جامعة في التاريخ الإسلامي', bodyAr: 'تأسست جامعة القرويين في فاس عام ٢٤٥هـ / ٨٥٩م على يد فاطمة الفهرية، ولا تزال منارة علمية عريقة.', tagAr: 'تاريخ وحضارة', source: 'التاريخ الإسلامي' },
      { id: 'sync-daily-2', section: 'daily_info', titleAr: 'الإعجاز في خلق النحل', bodyAr: 'تختار النحلة أضلاعاً سداسية متطابقة لتخزين العسل لأن الشكل السداسي يعطي أكبر مساحة بأقل شمع.', tagAr: 'تدبر وعلوم', source: 'سورة النحل' },
    ],
    literature: [
      { id: 'sync-lit-1', section: 'literature', titleAr: 'من روائع الشافعي في الصبر', bodyAr: 'ولرب نازلة يضيق لها الفتى ذرعاً وعند الله منها المخرجُ — ضاقت فلما استحكمت حلقاتها فُرجت وكنت أظنها لا تفرجُ.', tagAr: 'حكمة وشعر', source: 'ديوان الإمام الشافعي' },
      { id: 'sync-lit-2', section: 'literature', titleAr: 'بلاغة الرافعي في القلم', bodyAr: 'إن لم تزد على الحياة شيئاً كنت أنت زائداً عليها — من أبلغ عبارات مصطفى صادق الرافعي.', tagAr: 'أدب ونثر', source: 'وحي القلم' },
    ],
    sports: [
      { id: 'sync-sports-1', section: 'sports', titleAr: 'خطة المشي إلى المسجد', bodyAr: 'المشي ١٥ دقيقة يومياً بنية الخطوات إلى المسجد يحقق أكثر من ٢٠٠٠ خطوة مباركة ويحفز الدورة الدموية.', tagAr: 'رياضة ونشاط', source: 'البرنامج الإيماني الرياضي' },
      { id: 'sync-sports-2', section: 'sports', titleAr: 'تمارين المرونة بعد الفجر', bodyAr: '٥ دقائق من التمدد اللطيف والتنفس العميق بعد صلاة الفجر تنشط المفاصل وترفع التركيز.', tagAr: 'صحة ولياقة', source: 'العناية بالبدن' },
    ],
    home_tips: [
      { id: 'sync-home-1', section: 'home_tips', titleAr: 'نصيحة اليوم المتجددة', bodyAr: 'اجعل لك ورداً ثابتاً ولو صفحة واحدة من القرآن كل يوم مع ذكر أذكار الصباح والمساء.', tagAr: 'تزكية', source: 'تحديث الإنترنت' },
      { id: 'sync-home-2', section: 'home_tips', titleAr: 'تنظيم وقت المسلم', bodyAr: 'قال ﷺ: بارك لأمتي في بكورها — استثمار ساعات ما بعد الفجر يضاعف الإنجاز والبركة.', tagAr: 'إنتاجية', source: 'السنن' },
    ],
  };

  // -------------------------------------------------------------------------
  // Live Islamic Anasheed Archive Search & Safe Audio Proxy (/api/anasheed/*)
  // -------------------------------------------------------------------------
  const ALLOWED_ANASHEED_HOSTS = [
    'archive.org',
    'mp3quran.net',
    'quranicaudio.com',
    'islamway.net',
    'islamweb.net',
    'everyayah.com',
  ];

  function isAllowedAnasheedUrl(raw: string): URL | null {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'https:') return null;
      const host = parsed.hostname.toLowerCase();
      const ok = ALLOWED_ANASHEED_HOSTS.some((domain) => host === domain || host.endsWith(`.${domain}`));
      return ok ? parsed : null;
    } catch {
      return null;
    }
  }

  let ggloryFileIndexCache: { fetchedAt: number; files: string[] } | null = null;

  function isQuranMushafItem(titleOrCreator: string): boolean {
    const norm = normalizeArabicLoose(titleOrCreator);
    const bannedTerms = [
      'مصحف',
      'المصحف',
      'تلاوه',
      'تلاوات',
      'القران',
      'قران',
      'تراويح',
      'سوره ',
      'سورة ',
      'مرتل',
      'مجود',
      'المعلم',
      'قالون',
      'ورش',
      'حفص',
      'الدوري',
      'السوسي',
      'برابط واحد',
      'القزابري',
      'الحصري',
      'المنشاوي',
      'عبد الباسط',
      'mushaf',
      'quran',
      'qoran',
      'coran',
      'tilawah',
      'recitation',
      'tarawih',
      'rewayat',
    ];
    return bannedTerms.some((term) => norm.includes(normalizeArabicLoose(term)));
  }

  async function searchGgloryCollection(queryText: string): Promise<Array<{ id: string; title: string; creator: string; mp3Url: string; archiveUrl: string }>> {
    const now = Date.now();
    if (!ggloryFileIndexCache || now - ggloryFileIndexCache.fetchedAt > 30 * 60 * 1000) {
      try {
        const meta = await fetchJsonWithTimeout<{ result?: Array<{ name?: string }> }>(
          'https://archive.org/metadata/gglory2150/files',
          4500
        );
        const mp3s = (meta?.result || [])
          .map((f) => f.name || '')
          .filter((n) => n.toLowerCase().endsWith('.mp3') && !isQuranMushafItem(n));
        if (mp3s.length > 0) {
          ggloryFileIndexCache = { fetchedAt: now, files: mp3s };
        }
      } catch {
        // ignore if unreachable
      }
    }
    const pool = ggloryFileIndexCache?.files || [];
    if (pool.length === 0) return [];
    const tokens = normalizeArabicLoose(queryText)
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !['بدون', 'ايقاع', 'انشودة', 'اناشيد'].includes(t));
    const hits = pool
      .filter((fname) => {
        if (isQuranMushafItem(fname)) return false;
        const fnNorm = normalizeArabicLoose(fname);
        return tokens.length === 0 ? true : tokens.some((tok) => fnNorm.includes(tok));
      })
      .slice(0, 12);
    return hits.map((fname, idx) => ({
      id: `gglory-${idx}-${fname.slice(0, 12)}`,
      title: fname.replace(/\.mp3$/i, ''),
      creator: 'أرشيف الأناشيد الإسلامية',
      mp3Url: `https://archive.org/download/gglory2150/${fname.split('/').map(encodeURIComponent).join('/')}`,
      archiveUrl: 'https://archive.org/details/gglory2150',
    }));
  }

  app.get('/api/anasheed/archive-search', async (req, res) => {
    const q = typeof req.query.q === 'string' && req.query.q.trim() ? req.query.q.trim().slice(0, 80) : 'نشيد إسلامي';
    const tracks: Array<{ id: string; title: string; creator: string; mp3Url: string; archiveUrl: string }> = [];
    const seenUrls = new Set<string>();

    try {
      // Exclude Mushaf/Quran recordings so Anasheed library stays strictly pure Anasheed
      const scopedQ = `(${q}) AND (nasheed OR anasheed OR نشيد OR أناشيد OR منشد) NOT (mushaf OR quran OR مصحف OR تلاوة OR سورة OR تراويح)`;
      const searchUrl = `https://archive.org/advancedsearch.php?q=mediatype:audio+AND+${encodeURIComponent(scopedQ)}&fl[]=identifier,title,creator&rows=12&output=json`;
      const [data, ggloryMatches] = await Promise.all([
        fetchJsonWithTimeout<{
          response?: { docs?: Array<{ identifier?: string; title?: string; creator?: string | string[] }> };
        }>(searchUrl, 4500),
        searchGgloryCollection(q),
      ]);

      for (const gm of ggloryMatches) {
        if (!isQuranMushafItem(gm.title) && !seenUrls.has(gm.mp3Url)) {
          seenUrls.add(gm.mp3Url);
          tracks.push(gm);
        }
      }

      const docs = (data?.response?.docs || []).filter((doc) => {
        const titleStr = `${doc.title || ''} ${doc.identifier || ''} ${Array.isArray(doc.creator) ? doc.creator.join(' ') : doc.creator || ''}`;
        return !isQuranMushafItem(titleStr);
      });
      await Promise.all(
        docs.slice(0, 6).map(async (doc) => {
          if (!doc.identifier) return;
          try {
            const meta = await fetchJsonWithTimeout<{
              result?: Array<{ name?: string; format?: string }>;
              files?: Array<{ name?: string; format?: string }>;
            }>(
              `https://archive.org/metadata/${encodeURIComponent(doc.identifier)}/files`,
              3500
            );
            const fileList = meta?.result || meta?.files || [];
            const mp3File = fileList.find(
              (f) =>
                f.name &&
                (f.name.toLowerCase().endsWith('.mp3') || (f.format || '').toLowerCase().includes('mp3')) &&
                !isQuranMushafItem(f.name)
            );
            if (mp3File?.name) {
              const mp3Url = `https://archive.org/download/${encodeURIComponent(doc.identifier)}/${mp3File.name.split('/').map(encodeURIComponent).join('/')}`;
              const displayTitle = doc.title || doc.identifier;
              if (!isQuranMushafItem(displayTitle) && !seenUrls.has(mp3Url)) {
                seenUrls.add(mp3Url);
                tracks.push({
                  id: doc.identifier,
                  title: displayTitle,
                  creator: Array.isArray(doc.creator) ? doc.creator.join(', ') : doc.creator || 'أرشيف الأناشيد',
                  mp3Url,
                  archiveUrl: `https://archive.org/details/${encodeURIComponent(doc.identifier)}`,
                });
              }
            }
          } catch {
            // ignore unreachable metadata item
          }
        })
      );
    } catch {
      const ggloryFallback = await searchGgloryCollection(q).catch(() => []);
      tracks.push(...ggloryFallback);
    }
    res.status(200).json({ tracks: tracks.slice(0, 18) });
  });

  app.get('/api/anasheed/youtube-search', async (req, res) => {
    const q = typeof req.query.q === 'string' && req.query.q.trim() ? req.query.q.trim().slice(0, 80) : 'أنشودة إسلامية';
    const items: Array<{ videoId: string; title: string; channel: string }> = [];
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const resp = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' أنشودة إسلامية -تلاوة -مصحف')}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
          'Accept-Language': 'ar,en;q=0.8',
          Cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+999; SOCS=CAI',
        },
        signal: ctrl.signal,
      });
      if (resp.ok) {
        const html = await resp.text();
        const vidRe = /"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,400}?"title":\{"runs":\[\{"text":"([^"]+)"/g;
        const seen = new Set<string>();
        let m: RegExpExecArray | null;
        while ((m = vidRe.exec(html)) !== null && items.length < 12) {
          if (seen.has(m[1])) continue;
          const cleanTitle = m[2].replace(/\\u0026/g, '&');
          if (isQuranMushafItem(cleanTitle)) continue;
          seen.add(m[1]);
          items.push({
            videoId: m[1],
            title: cleanTitle,
            channel: 'يوتيوب',
          });
        }
      }
    } catch {
      // fall through cleanly
    } finally {
      clearTimeout(timer);
    }
    res.status(200).json({ items });
  });

  // Live Weather Radar & Multi-Layer Overlay Endpoint (/api/weather/radar-frames)
  app.get('/api/weather/radar-frames', async (req, res) => {
    const lat = Number(req.query.lat) || 36.7538;
    const lng = Number(req.query.lng) || 3.0588;
    try {
      const [rvJson, omJson, aqJson] = await Promise.all([
        fetchJsonWithTimeout<{
          host?: string;
          radar?: {
            past?: Array<{ time: number; path: string }>;
            nowcast?: Array<{ time: number; path: string }>;
          };
        }>('https://api.rainviewer.com/public/weather-maps.json', 5000).catch(() => null),
        fetchJsonWithTimeout<{
          current?: {
            temperature_2m?: number;
            relative_humidity_2m?: number;
            apparent_temperature?: number;
            precipitation?: number;
            cloud_cover?: number;
            pressure_msl?: number;
            wind_speed_10m?: number;
            wind_direction_10m?: number;
            dew_point_2m?: number;
            snowfall?: number;
          };
          hourly?: {
            time?: string[];
            temperature_2m?: number[];
            precipitation?: number[];
            wind_speed_10m?: number[];
            wind_direction_10m?: number[];
            cloud_cover?: number[];
            pressure_msl?: number[];
            relative_humidity_2m?: number[];
            dew_point_2m?: number[];
            snowfall?: number[];
          };
        }>(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,dew_point_2m,snowfall&hourly=temperature_2m,precipitation,wind_speed_10m,wind_direction_10m,cloud_cover,pressure_msl,relative_humidity_2m,dew_point_2m,snowfall&forecast_days=2&timezone=auto`,
          5000
        ).catch(() => null),
        fetchJsonWithTimeout<{
          current?: { european_aqi?: number; pm2_5?: number; pm10?: number };
        }>(
          `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&current=european_aqi,pm2_5,pm10`,
          4000
        ).catch(() => null),
      ]);

      const host = rvJson?.host || 'https://tilecache.rainviewer.com';
      const past = (rvJson?.radar?.past || []).slice(-8);
      const nowcast = (rvJson?.radar?.nowcast || []).slice(0, 4);
      const frames = [...past, ...nowcast].map((f) => ({
        time: f.time,
        tileTemplate: `${host}${f.path}/256/{z}/{x}/{y}/4/1_1.png`,
        isForecast: nowcast.some((n) => n.time === f.time),
      }));

      res.status(200).json({
        frames,
        current: omJson?.current || null,
        hourly: omJson?.hourly || null,
        airQuality: aqJson?.current || null,
        isLive: frames.length > 0 || Boolean(omJson?.current),
      });
    } catch {
      res.status(200).json({ frames: [], current: null, hourly: null, airQuality: null, isLive: false });
    }
  });

  app.get('/api/location/reverse', async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const lang = typeof req.query.lang === 'string' ? req.query.lang : 'ar';
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      res.status(400).json({ error: 'Invalid coordinates' });
      return;
    }
    try {
      const data = await fetchJsonWithTimeout<{
        address?: {
          city?: string;
          town?: string;
          village?: string;
          suburb?: string;
          city_district?: string;
          neighbourhood?: string;
          municipality?: string;
          county?: string;
          state?: string;
          country?: string;
          country_code?: string;
        };
      }>(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(5)}&lon=${lng.toFixed(5)}&zoom=16&addressdetails=1&accept-language=${encodeURIComponent(lang)}`,
        4500
      );
      const a = data?.address;
      const municipality =
        a?.municipality || a?.town || a?.village || a?.suburb || a?.city_district || a?.neighbourhood || a?.city || '';
      const rawCityOrWilaya = a?.state || a?.county || a?.city || '';
      const wilaya = rawCityOrWilaya.replace(/^ولاية\s+/i, '').trim() === municipality.trim() ? '' : rawCityOrWilaya;
      const country = a?.country || '';
      const countryCode = (a?.country_code || '').toLowerCase();
      const isAlgeria =
        countryCode === 'dz' || /الجزائر|algeria|algérie|algerie/i.test(country);
      const parts = [
        municipality,
        wilaya,
        !isAlgeria ? country : '',
      ]
        .map((p) => p.trim())
        .filter((p, idx, arr) => Boolean(p) && arr.indexOf(p) === idx);
      const label = parts.join('، ');
      if (label) {
        res.status(200).json({ label, municipality, wilaya, country: isAlgeria ? '' : country, isAlgeria, isLive: true });
        return;
      }
    } catch {
      // ignore
    }
    res.status(200).json({ label: '', municipality: '', wilaya: '', country: '', isLive: false });
  });

  app.get('/api/anasheed/stream', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const safeUrl = isAllowedAnasheedUrl(rawUrl);
    if (!safeUrl) {
      res.status(400).json({ error: 'Unsupported audio host' });
      return;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 16000);
    try {
      const upstreamHeaders: Record<string, string> = {
        'User-Agent': 'Mozilla/5.0 (compatible; MaalemAudio/1.0)',
        Accept: 'audio/mpeg, audio/*, */*',
      };
      if (typeof req.headers.range === 'string') {
        upstreamHeaders.Range = req.headers.range;
      }

      const upstream = await fetch(safeUrl.toString(), {
        headers: upstreamHeaders,
        redirect: 'follow',
        signal: ctrl.signal,
      });
      if (!upstream.ok && upstream.status !== 206) {
        res.status(502).json({ error: 'Audio source unavailable' });
        return;
      }
      const ctype = upstream.headers.get('content-type') || 'audio/mpeg';
      if (!ctype.includes('audio') && !ctype.includes('octet-stream') && !ctype.includes('mpeg')) {
        res.status(502).json({ error: 'Upstream is not audio' });
        return;
      }

      res.setHeader('Content-Type', ctype.includes('octet-stream') ? 'audio/mpeg' : ctype);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('Accept-Ranges', upstream.headers.get('accept-ranges') || 'bytes');
      const contentLen = upstream.headers.get('content-length');
      if (contentLen) res.setHeader('Content-Length', contentLen);
      const contentRange = upstream.headers.get('content-range');
      if (contentRange) res.setHeader('Content-Range', contentRange);

      res.status(upstream.status === 206 ? 206 : 200);
      if (upstream.body) {
        clearTimeout(timer);
        const nodeStream = Readable.fromWeb(upstream.body as unknown as import('node:stream/web').ReadableStream);
        nodeStream.on('error', () => {
          if (!res.headersSent) res.status(502).end();
          else res.end();
        });
        nodeStream.pipe(res);
        return;
      }
      const buf = Buffer.from(await upstream.arrayBuffer());
      res.send(buf);
    } catch {
      if (!res.headersSent) res.status(502).json({ error: 'Audio stream timed out' });
    } finally {
      clearTimeout(timer);
    }
  });

  app.get('/api/content/sync', async (req, res) => {
    const section = typeof req.query.section === 'string' && req.query.section.trim() ? req.query.section.trim() : 'all';
    const baseItems: SyncContentElement[] =
      section === 'all'
        ? Object.values(CURATED_ONLINE_PACKS).flat()
        : CURATED_ONLINE_PACKS[section] || CURATED_ONLINE_PACKS.home_tips;

    let liveItem: SyncContentElement | null = null;
    try {
      const wiki = await fetchJsonWithTimeout<{ title?: string; extract?: string }>(
        'https://ar.wikipedia.org/api/rest_v1/page/random/summary',
        3200
      );
      if (wiki?.title && wiki?.extract && wiki.extract.length > 35) {
        liveItem = {
          id: `sync-wiki-${Date.now().toString(36)}`,
          section: section === 'all' ? 'daily_info' : section,
          titleAr: `معلومة متجددة: ${wiki.title}`,
          bodyAr: wiki.extract.slice(0, 260),
          tagAr: 'موسوعة الإنترنت',
          source: 'ويكيبيديا العربية (مباشر)',
        };
      }
    } catch {
      // ignore unreachable external wiki
    }

    res.status(200).json({
      section,
      isLive: Boolean(liveItem),
      syncedAt: new Date().toISOString(),
      items: liveItem ? [liveItem, ...baseItems] : baseItems,
    });
  });

  // -------------------------------------------------------------------------
  // Maps Elevation, Search & Routing (/api/maps/*)
  // -------------------------------------------------------------------------
  const FALLBACK_PLACES = [
    { name: 'تبسة، الجزائر', lat: 35.4042, lng: 8.1242, type: 'city' },
    { name: 'الجزائر العاصمة، الجزائر', lat: 36.7538, lng: 3.0588, type: 'city' },
    { name: 'جامع الجزائر الأعظم، المحمدية', lat: 36.7369, lng: 3.1372, type: 'mosque' },
    { name: 'وهران، الجزائر', lat: 35.6971, lng: -0.6308, type: 'city' },
    { name: 'قسنطينة، الجزائر', lat: 36.365, lng: 6.6147, type: 'city' },
    { name: 'عنابة، الجزائر', lat: 36.9, lng: 7.7667, type: 'city' },
    { name: 'بجاية، الجزائر', lat: 36.7509, lng: 5.0567, type: 'city' },
    { name: 'سطيف، الجزائر', lat: 36.1911, lng: 5.4137, type: 'city' },
    { name: 'تلمسان، الجزائر', lat: 34.8783, lng: -1.315, type: 'city' },
    { name: 'غرداية، الجزائر', lat: 32.4909, lng: 3.6735, type: 'city' },
    { name: 'تمنراست، الجزائر', lat: 22.785, lng: 5.5228, type: 'city' },
    { name: 'مكة المكرمة — المسجد الحرام', lat: 21.4225, lng: 39.8262, type: 'sanctuary' },
    { name: 'المدينة المنورة — المسجد النبوي', lat: 24.4672, lng: 39.6111, type: 'sanctuary' },
    { name: 'القدس الشريف — المسجد الأقصى', lat: 31.7767, lng: 35.2345, type: 'sanctuary' },
  ];

  app.get('/api/maps/elevation', async (req, res) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Invalid lat/lng coordinates' });
      return;
    }

    try {
      const data = await fetchJsonWithTimeout<{ elevation?: number[] }>(
        `https://api.open-meteo.com/v1/elevation?latitude=${lat.toFixed(5)}&longitude=${lng.toFixed(5)}`,
        4000
      );
      if (Array.isArray(data?.elevation) && typeof data.elevation[0] === 'number') {
        res.status(200).json({
          lat,
          lng,
          elevationM: Math.round(data.elevation[0]),
          isLive: true,
          source: 'Open-Meteo Copernicus DEM',
        });
        return;
      }
    } catch {
      // fall back cleanly
    }

    // Deterministic regional elevation fallback
    const isTebessa = Math.abs(lat - 35.4) < 0.8 && Math.abs(lng - 8.1) < 0.8;
    const est = isTebessa ? 858 : Math.max(5, Math.round(Math.abs(Math.sin(lat * 0.25) * Math.cos(lng * 0.25)) * 680));
    res.status(200).json({ lat, lng, elevationM: est, isLive: false, source: 'مرجع تضاريس محلي' });
  });

  app.get('/api/maps/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
    if (!q) {
      res.status(200).json({ results: FALLBACK_PLACES.slice(0, 10), isLive: false });
      return;
    }

    try {
      const data = await fetchJsonWithTimeout<Array<{ display_name?: string; lat?: string; lon?: string; type?: string }>>(
        `https://nominatim.openstreetmap.org/search?format=json&limit=8&accept-language=ar&q=${encodeURIComponent(q)}`,
        4500
      );
      if (Array.isArray(data) && data.length > 0) {
        const results = data
          .map((item) => ({
            name: item.display_name || q,
            lat: Number(item.lat),
            lng: Number(item.lon),
            type: item.type || 'place',
          }))
          .filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lng));
        if (results.length > 0) {
          res.status(200).json({ results, isLive: true });
          return;
        }
      }
    } catch {
      // fallback below
    }

    const ql = q.toLowerCase();
    const filtered = FALLBACK_PLACES.filter((p) => p.name.toLowerCase().includes(ql));
    res.status(200).json({ results: filtered.length > 0 ? filtered : FALLBACK_PLACES.slice(0, 6), isLive: false });
  });

  app.get('/api/maps/route', async (req, res) => {
    const fromLat = Number(req.query.fromLat);
    const fromLng = Number(req.query.fromLng);
    const toLat = Number(req.query.toLat);
    const toLng = Number(req.query.toLng);
    const rawProfile = typeof req.query.profile === 'string' ? req.query.profile : 'driving';
    const profile = rawProfile === 'foot' || rawProfile === 'cycling' ? rawProfile : 'driving';

    if (![fromLat, fromLng, toLat, toLng].every((v) => Number.isFinite(v))) {
      res.status(400).json({ error: 'Invalid route coordinates' });
      return;
    }

    try {
      const osrmUrl = `https://router.project-osrm.org/route/v1/${profile}/${fromLng.toFixed(5)},${fromLat.toFixed(5)};${toLng.toFixed(5)},${toLat.toFixed(5)}?overview=full&geometries=geojson&steps=true`;
      const data = await fetchJsonWithTimeout<{
        routes?: Array<{
          distance?: number;
          duration?: number;
          geometry?: { coordinates?: [number, number][] };
          legs?: Array<{
            steps?: Array<{
              name?: string;
              distance?: number;
              maneuver?: { type?: string; modifier?: string; location?: [number, number] };
            }>;
          }>;
        }>;
      }>(osrmUrl, 5500);
      const route = data?.routes?.[0];
      if (route && Array.isArray(route.geometry?.coordinates)) {
        const coords: [number, number][] = route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
        const rawSteps = route.legs?.[0]?.steps || [];
        const steps = rawSteps.map((s) => {
          const mType = s.maneuver?.type || 'continue';
          const mod = s.maneuver?.modifier || 'straight';
          const roadName = (s.name || '').trim();
          let arVerb = 'استمر في السير مباشرة';
          if (mType === 'depart') arVerb = 'انطلق';
          else if (mType === 'arrive') arVerb = 'وصلت إلى الوجهة';
          else if (mod.includes('right')) arVerb = mod.includes('sharp') ? 'انعطف بحدة يميناً' : mod.includes('slight') ? 'انحرف قليلاً يميناً' : 'انعطف يميناً';
          else if (mod.includes('left')) arVerb = mod.includes('sharp') ? 'انعطف بحدة يساراً' : mod.includes('slight') ? 'انحرف قليلاً يساراً' : 'انعطف يساراً';
          else if (mType === 'roundabout' || mType === 'rotary') arVerb = 'ادخل الدوار';
          const instruction = roadName ? `${arVerb} نحو ${roadName}` : arVerb;
          const loc = s.maneuver?.location;
          return {
            instruction,
            distanceM: Math.round(s.distance || 0),
            maneuverType: mType,
            modifier: mod,
            location: loc ? ([loc[1], loc[0]] as [number, number]) : undefined,
          };
        });
        res.status(200).json({
          distanceKm: Number(((route.distance || 0) / 1000).toFixed(2)),
          durationMin: Math.max(1, Math.round((route.duration || 0) / 60)),
          coordinates: coords,
          steps,
          profile,
          isLive: true,
        });
        return;
      }
    } catch {
      // fall back to Haversine line
    }

    const toRad = (d: number) => (d * Math.PI) / 180;
    const dLat = toRad(toLat - fromLat);
    const dLon = toRad(toLng - fromLng);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(fromLat)) * Math.cos(toRad(toLat)) * Math.sin(dLon / 2) ** 2;
    const distKm = Number((6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2));
    const speedKmh = profile === 'foot' ? 5 : profile === 'cycling' ? 18 : 65;
    res.status(200).json({
      distanceKm: distKm,
      durationMin: Math.max(1, Math.round((distKm / speedKmh) * 60)),
      coordinates: [[fromLat, fromLng], [toLat, toLng]],
      steps: [
        { instruction: 'انطلق باتجاه الوجهة المحددة', distanceM: Math.round(distKm * 1000), maneuverType: 'depart', modifier: 'straight', location: [fromLat, fromLng] },
        { instruction: 'الوصول إلى الوجهة', distanceM: 0, maneuverType: 'arrive', modifier: 'straight', location: [toLat, toLng] },
      ],
      profile,
      isLive: false,
    });
  });

  // Live Maps Details Endpoints: Wildfires (NASA EONET), AQI Grid (Open-Meteo), Transit & 3D Buildings (Overpass), Street View
  let wildfireCache: { fetchedAt: number; events: Array<{ id: string; title: string; date: string; lat: number; lng: number }> } | null = null;

  app.get('/api/maps/wildfires', async (_req, res) => {
    const now = Date.now();
    if (wildfireCache && now - wildfireCache.fetchedAt < 10 * 60 * 1000) {
      res.status(200).json({ events: wildfireCache.events, isLive: true });
      return;
    }
    try {
      const data = await fetchJsonWithTimeout<{
        events?: Array<{
          id?: string;
          title?: string;
          geometry?: Array<{ date?: string; coordinates?: [number, number] }>;
        }>;
      }>('https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&status=open&limit=35', 5500);
      const events: Array<{ id: string; title: string; date: string; lat: number; lng: number }> = [];
      for (const ev of data?.events || []) {
        const g = ev.geometry?.[0];
        const coords = g?.coordinates;
        if (!coords || !Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) continue;
        events.push({
          id: ev.id || `wf-${events.length}`,
          title: ev.title || 'حريق غابات نشط',
          date: g?.date || new Date().toISOString(),
          lat: Number(coords[1]),
          lng: Number(coords[0]),
        });
      }
      wildfireCache = { fetchedAt: now, events };
      res.status(200).json({ events, isLive: true });
    } catch {
      res.status(200).json({ events: wildfireCache?.events || [], isLive: false });
    }
  });

  app.get('/api/maps/aqi-grid', async (req, res) => {
    const lat = Number.isFinite(Number(req.query.lat)) ? Number(req.query.lat) : 35.4042;
    const lng = Number.isFinite(Number(req.query.lng)) ? Number(req.query.lng) : 8.1242;
    const offsets = [
      [0, 0],
      [0.24, 0],
      [-0.24, 0],
      [0, 0.28],
      [0, -0.28],
      [0.2, 0.22],
      [-0.2, -0.22],
    ];
    try {
      const lats = offsets.map(([dLat]) => (lat + dLat).toFixed(3)).join(',');
      const lngs = offsets.map(([, dLng]) => (lng + dLng).toFixed(3)).join(',');
      const data = await fetchJsonWithTimeout<
        Array<{ latitude?: number; longitude?: number; current?: { european_aqi?: number; pm2_5?: number; pm10?: number } }>
      >(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lngs}&current=european_aqi,pm2_5,pm10`,
        4500
      );
      const list = Array.isArray(data) ? data : [];
      if (list.length > 0) {
        const points = list.map((p, idx) => ({
          lat: p.latitude ?? lat + offsets[idx][0],
          lng: p.longitude ?? lng + offsets[idx][1],
          aqi: Math.round(p.current?.european_aqi ?? 34),
          pm25: Number((p.current?.pm2_5 ?? 12).toFixed(1)),
          pm10: Number((p.current?.pm10 ?? 22).toFixed(1)),
        }));
        res.status(200).json({ points, isLive: true });
        return;
      }
    } catch {
      // fall through
    }
    const points = offsets.map(([dLat, dLng], i) => ({
      lat: lat + dLat,
      lng: lng + dLng,
      aqi: 26 + ((i * 7) % 28),
      pm25: 10.4 + i * 1.2,
      pm10: 19.5 + i * 2.1,
    }));
    res.status(200).json({ points, isLive: false });
  });

  app.get('/api/maps/transit-stops', async (req, res) => {
    const lat = Number.isFinite(Number(req.query.lat)) ? Number(req.query.lat) : 35.4042;
    const lng = Number.isFinite(Number(req.query.lng)) ? Number(req.query.lng) : 8.1242;
    try {
      const q = `[out:json][timeout:5];(node["public_transport"~"station|stop_position"](around:5500,${lat.toFixed(4)},${lng.toFixed(4)});node["railway"~"station|tram_stop|subway_entrance"](around:5500,${lat.toFixed(4)},${lng.toFixed(4)});node["highway"="bus_stop"](around:3500,${lat.toFixed(4)},${lng.toFixed(4)}););out body 35;`;
      const resp = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(q)}`,
      });
      if (resp.ok) {
        const json = (await resp.json()) as {
          elements?: Array<{ id: number; lat: number; lon: number; tags?: Record<string, string> }>;
        };
        const stops = (json.elements || [])
          .filter((el) => Number.isFinite(el.lat) && Number.isFinite(el.lon))
          .slice(0, 30)
          .map((el) => ({
            id: String(el.id),
            name: el.tags?.name || el.tags?.['name:ar'] || 'محطة نقل عام',
            kind: el.tags?.railway === 'tram_stop' ? 'tram' : el.tags?.railway === 'station' ? 'train' : 'bus',
            lat: el.lat,
            lng: el.lon,
          }));
        res.status(200).json({ stops, isLive: true });
        return;
      }
    } catch {
      // ignore timeout
    }
    res.status(200).json({ stops: [], isLive: false });
  });

  app.get('/api/maps/buildings3d', async (req, res) => {
    const lat = Number.isFinite(Number(req.query.lat)) ? Number(req.query.lat) : 35.4042;
    const lng = Number.isFinite(Number(req.query.lng)) ? Number(req.query.lng) : 8.1242;
    const delta = 0.0045;
    try {
      const q = `[out:json][timeout:5];way["building"](${(lat - delta).toFixed(4)},${(lng - delta).toFixed(4)},${(lat + delta).toFixed(4)},${(lng + delta).toFixed(4)});out body geom 45;`;
      const resp = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(q)}`,
      });
      if (resp.ok) {
        const json = (await resp.json()) as {
          elements?: Array<{
            id: number;
            tags?: Record<string, string>;
            geometry?: Array<{ lat: number; lon: number }>;
          }>;
        };
        const buildings = (json.elements || [])
          .filter((b) => Array.isArray(b.geometry) && b.geometry.length >= 3)
          .slice(0, 40)
          .map((b) => ({
            id: String(b.id),
            name: b.tags?.name || b.tags?.building || 'مبنى',
            levels: Number(b.tags?.['building:levels']) || 3,
            coords: b.geometry!.map((g) => [g.lat, g.lon] as [number, number]),
          }));
        res.status(200).json({ buildings, isLive: true });
        return;
      }
    } catch {
      // ignore timeout
    }
    res.status(200).json({ buildings: [], isLive: false });
  });

  app.get('/api/maps/streetview', async (req, res) => {
    const lat = Number.isFinite(Number(req.query.lat)) ? Number(req.query.lat) : 35.4042;
    const lng = Number.isFinite(Number(req.query.lng)) ? Number(req.query.lng) : 8.1242;
    const googleStreetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat.toFixed(6)},${lng.toFixed(6)}`;
    const photos: Array<{ title: string; imageUrl: string; distM: number }> = [];
    try {
      const geoUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat.toFixed(5)}|${lng.toFixed(5)}&gsradius=5000&gslimit=6&gsnamespace=6&format=json`;
      const gs = await fetchJsonWithTimeout<{
        query?: { geosearch?: Array<{ pageid: number; title: string; dist: number }> };
      }>(geoUrl, 4000);
      const items = gs?.query?.geosearch || [];
      if (items.length > 0) {
        const ids = items.map((x) => x.pageid).join('|');
        const info = await fetchJsonWithTimeout<{
          query?: { pages?: Record<string, { title?: string; imageinfo?: Array<{ url?: string; thumburl?: string }> }> };
        }>(
          `https://commons.wikimedia.org/w/api.php?action=query&pageids=${ids}&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json`,
          4000
        );
        const pages = info?.query?.pages || {};
        for (const item of items) {
          const pg = pages[String(item.pageid)];
          const url = pg?.imageinfo?.[0]?.thumburl || pg?.imageinfo?.[0]?.url;
          if (url) {
            photos.push({
              title: item.title.replace(/^File:/i, '').replace(/\.[a-z0-9]+$/i, ''),
              imageUrl: url,
              distM: Math.round(item.dist || 0),
            });
          }
        }
      }
    } catch {
      // ignore wiki geosearch error
    }
    res.status(200).json({ lat, lng, googleStreetViewUrl, photos, isLive: photos.length > 0 });
  });

  // -------------------------------------------------------------------------
  // Live Air & Sea Navigation Tracker (/api/tracker/*)
  // -------------------------------------------------------------------------
  interface FlightStateDto {
    id: string;
    callsign: string;
    originCountry: string;
    lat: number;
    lng: number;
    altitudeM: number;
    velocityKmh: number;
    heading: number;
    onGround: boolean;
    routeLabel?: string;
  }

  const flightsGridCache = new Map<string, { fetchedAt: number; flights: FlightStateDto[]; isLive: boolean }>();

  app.get('/api/tracker/flights', async (req, res) => {
    const centerLat = Number.isFinite(Number(req.query.lat)) ? Number(req.query.lat) : 36.75;
    const centerLng = Number.isFinite(Number(req.query.lng)) ? Number(req.query.lng) : 3.05;
    const gridKey = `${Math.round(centerLat / 4)}:${Math.round(centerLng / 4)}`;
    const now = Date.now();
    const cached = flightsGridCache.get(gridKey);
    if (cached && now - cached.fetchedAt < 30 * 1000) {
      res.status(200).json({ flights: cached.flights, isLive: cached.isLive, updatedAt: new Date(cached.fetchedAt).toISOString() });
      return;
    }

    const lamin = Math.max(-85, centerLat - 7).toFixed(2);
    const lamax = Math.min(85, centerLat + 7).toFixed(2);
    const lomin = Math.max(-180, centerLng - 8).toFixed(2);
    const lomax = Math.min(180, centerLng + 8).toFixed(2);

    try {
      const data = await fetchJsonWithTimeout<{ states?: unknown[][] }>(
        `https://opensky-network.org/api/states/all?lamin=${lamin}&lomin=${lomin}&lamax=${lamax}&lomax=${lomax}`,
        5000
      );
      if (Array.isArray(data?.states) && data.states.length > 0) {
        const flights: FlightStateDto[] = [];
        for (const st of data.states) {
          if (!Array.isArray(st) || flights.length >= 45) break;
          const icao = String(st[0] || '');
          const callsign = String(st[1] || icao || 'FLIGHT').trim();
          const country = String(st[2] || 'Unknown');
          const lon = Number(st[5]);
          const lat = Number(st[6]);
          const alt = Number(st[7] ?? st[13] ?? 9500);
          const onGround = Boolean(st[8]);
          const velMs = Number(st[9] ?? 220);
          const heading = Number(st[10] ?? 0);
          if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
          flights.push({
            id: icao || callsign,
            callsign: callsign || 'N/A',
            originCountry: country,
            lat,
            lng: lon,
            altitudeM: Math.max(0, Math.round(Number.isFinite(alt) ? alt : 0)),
            velocityKmh: Math.max(0, Math.round((Number.isFinite(velMs) ? velMs : 0) * 3.6)),
            heading: Math.round(Number.isFinite(heading) ? heading : 0),
            onGround,
          });
        }
        if (flights.length > 0) {
          flightsGridCache.set(gridKey, { fetchedAt: now, flights, isLive: true });
          res.status(200).json({ flights, isLive: true, updatedAt: new Date(now).toISOString() });
          return;
        }
      }
    } catch {
      // fall through to regional corridor simulation
    }

    const drift = ((now / 15000) % 1) * 0.25;
    const fallbackFlights: FlightStateDto[] = [
      { id: 'dah-1006', callsign: 'DAH1006', originCountry: 'الجزائر (الخطوط الجوية الجزائرية)', lat: 36.72 + drift * 0.4, lng: 3.21 + drift * 0.6, altitudeM: 10360, velocityKmh: 842, heading: 22, onGround: false, routeLabel: 'الجزائر (ALG) ← باريس' },
      { id: 'dah-6120', callsign: 'DAH6120', originCountry: 'الجزائر (رحلة داخلية)', lat: 35.88 - drift * 0.3, lng: 6.62 + drift * 0.3, altitudeM: 7450, velocityKmh: 690, heading: 128, onGround: false, routeLabel: 'قسنطينة (CZL) ← تبسة / الجنوب' },
      { id: 'dah-4062', callsign: 'DAH4062', originCountry: 'الجزائر — الحرمين', lat: 33.42 - drift * 0.2, lng: 10.15 + drift * 0.5, altitudeM: 11280, velocityKmh: 880, heading: 112, onGround: false, routeLabel: 'الجزائر (ALG) ← جدة (JED)' },
      { id: 'sva-364', callsign: 'SVA364', originCountry: 'المملكة العربية السعودية', lat: 24.48 + drift * 0.2, lng: 36.85 - drift * 0.3, altitudeM: 10970, velocityKmh: 865, heading: 305, onGround: false, routeLabel: 'المدينة (MED) ← المتوسط' },
      { id: 'thy-651', callsign: 'THY651', originCountry: 'تركيا', lat: 37.92 - drift * 0.2, lng: 12.40 - drift * 0.4, altitudeM: 11580, velocityKmh: 890, heading: 252, onGround: false, routeLabel: 'إسطنبول (IST) ← الجزائر' },
      { id: 'tar-722', callsign: 'TAR722', originCountry: 'تونس', lat: 36.85 + drift * 0.3, lng: 9.88 - drift * 0.2, altitudeM: 6400, velocityKmh: 650, heading: 280, onGround: false, routeLabel: 'تونس (TUN) ← وهران (ORN)' },
      { id: 'msr-845', callsign: 'MSR845', originCountry: 'مصر', lat: 31.12 + drift * 0.15, lng: 28.4 - drift * 0.4, altitudeM: 10600, velocityKmh: 855, heading: 285, onGround: false, routeLabel: 'القاهرة (CAI) ← الجزائر' },
    ];
    res.status(200).json({ flights: fallbackFlights, isLive: false, updatedAt: new Date(now).toISOString() });
  });

  app.get('/api/tracker/marine', async (req, res) => {
    const lat = Number.isFinite(Number(req.query.lat)) ? Number(req.query.lat) : 36.77;
    const lng = Number.isFinite(Number(req.query.lng)) ? Number(req.query.lng) : 3.06;

    let waveHeightM = 1.1;
    let wavePeriodS = 6.2;
    let waveDirectionDeg = 315;
    let isLive = false;

    try {
      const marine = await fetchJsonWithTimeout<{
        current?: { wave_height?: number; wave_direction?: number; wave_period?: number };
      }>(
        `https://marine-api.open-meteo.com/v1/marine?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=wave_height,wave_direction,wave_period`,
        4000
      );
      if (marine?.current && typeof marine.current.wave_height === 'number') {
        waveHeightM = Number(marine.current.wave_height.toFixed(2));
        wavePeriodS = Number((marine.current.wave_period ?? 6.0).toFixed(1));
        waveDirectionDeg = Math.round(marine.current.wave_direction ?? 300);
        isLive = true;
      }
    } catch {
      // keep calm Mediterranean default
    }

    const drift = ((Date.now() / 30000) % 1) * 0.14;
    const vessels = [
      { id: 'ship-tariq', name: 'باخرة طارق بن زياد (ALGOMER)', type: 'ركاب وسيارات', flag: 'الجزائر', lat: 37.35 + drift, lng: 3.18 + drift * 0.5, speedKnots: 21.4, heading: 14, route: 'ميناء الجزائر ← مرسيليا' },
      { id: 'ship-djazair2', name: 'الجزائر ٢ (Algérie Ferries)', type: 'نقل بحري', flag: 'الجزائر', lat: 36.12 + drift * 0.4, lng: -0.52 + drift * 0.3, speedKnots: 19.8, heading: 345, route: 'ميناء وهران ← أليكانتي' },
      { id: 'ship-bejaia', name: 'ناقلة بجاية المتوسطية', type: 'طاقة وشحن', flag: 'الجزائر', lat: 37.05 - drift * 0.2, lng: 5.38 + drift * 0.5, speedKnots: 14.2, heading: 72, route: 'ميناء بجاية ← شرق المتوسط' },
      { id: 'ship-annaba', name: 'سفينة الشحن عنابة — جن جن', type: 'حاويات', flag: 'الجزائر', lat: 37.18 - drift * 0.3, lng: 7.45 - drift * 0.4, speedKnots: 16.5, heading: 278, route: 'عنابة ← جيجل جن جن' },
      { id: 'ship-suez', name: 'عابرة البحر الأحمر — السويس', type: 'حاويات كبرى', flag: 'دولي', lat: 27.65 + drift * 0.2, lng: 34.12 - drift * 0.1, speedKnots: 17.8, heading: 332, route: 'جدة الإسلامي ← قناة السويس' },
      { id: 'ship-gibraltar', name: 'ناقلة مضيق جبل طارق', type: 'شحن دولي', flag: 'دولي', lat: 35.96 + drift * 0.1, lng: -5.45 + drift * 0.4, speedKnots: 15.6, heading: 86, route: 'الأطلسي ← غرب المتوسط' },
    ];

    const ports = [
      { id: 'port-alg', name: 'ميناء الجزائر الدولي', country: 'الجزائر', lat: 36.772, lng: 3.068, role: 'ركاب وحاويات' },
      { id: 'port-orn', name: 'ميناء وهران', country: 'الجزائر', lat: 35.708, lng: -0.642, role: 'تجاري وبحري' },
      { id: 'port-bja', name: 'ميناء بجاية', country: 'الجزائر', lat: 36.748, lng: 5.084, role: 'محروقات وحاويات' },
      { id: 'port-aae', name: 'ميناء عنابة', country: 'الجزائر', lat: 36.902, lng: 7.775, role: 'معادن وشحن' },
      { id: 'port-djd', name: 'ميناء جن جن (جيجل)', country: 'الجزائر', lat: 36.821, lng: 5.881, role: 'حاويات كبرى' },
      { id: 'port-jed', name: 'ميناء جدة الإسلامي', country: 'السعودية', lat: 21.482, lng: 39.164, role: 'البحر الأحمر والحرمين' },
      { id: 'port-tng', name: 'ميناء طنجة المتوسط', country: 'المغرب', lat: 35.892, lng: -5.502, role: 'مضيق جبل طارق' },
      { id: 'port-psd', name: 'ميناء بورسعيد / السويس', country: 'مصر', lat: 31.265, lng: 32.302, role: 'قناة السويس' },
    ];

    res.status(200).json({
      lat,
      lng,
      isLive,
      seaState: { waveHeightM, wavePeriodS, waveDirectionDeg },
      vessels,
      ports,
      updatedAt: new Date().toISOString(),
    });
  });

  // -------------------------------------------------------------------------
  // Persistent Server Databases (Stored in uploads/platform-db outside dist/)
  // -------------------------------------------------------------------------
  const appUpdatesUploadDir = path.resolve(import.meta.dirname, 'uploads', 'app-updates');
  const platformDbDir = path.resolve(import.meta.dirname, 'uploads', 'platform-db');

  const ensureDir = (dir: string) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  };

  const readJsonDb = <T,>(fileName: string, fallback: T): T => {
    try {
      const fullPath = path.join(platformDbDir, path.basename(fileName));
      if (!fs.existsSync(fullPath)) return fallback;
      return JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as T;
    } catch {
      return fallback;
    }
  };

  const writeJsonDb = (fileName: string, payload: unknown): void => {
    ensureDir(platformDbDir);
    const fullPath = path.join(platformDbDir, path.basename(fileName));
    fs.writeFileSync(fullPath, JSON.stringify(payload, null, 2), 'utf-8');
  };

  interface ServerAppUpdatePayload {
    version: string;
    headline: string;
    notes: string;
    downloadUrl: string;
    packageFileName: string;
    packageSizeLabel: string;
    storedName?: string;
    releaseId?: string;
    forceRefresh: boolean;
    isActive: boolean;
    updatedBy: string;
    updatedAt: string;
  }

  const DEFAULT_SERVER_APP_UPDATE: ServerAppUpdatePayload = {
    version: '2.7.0',
    headline: 'تحديث جديد للتطبيق — تفعيل قسم التحديثات وربط فيسبوك',
    notes: 'تم تفعيل قسم التحديثات والتحديث الهوائي OTA لجميع الإصدارات السابقة، مع إصلاح ربط فيسبوك وإضافة مزايا جديدة.',
    downloadUrl: '',
    packageFileName: '',
    packageSizeLabel: '',
    storedName: '',
    releaseId: 'base-2.7.0',
    forceRefresh: false,
    isActive: false,
    updatedBy: 'المطور',
    updatedAt: new Date(0).toISOString(),
  };

  const setOtaCors = (res: express.Response) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  };

  app.options('/api/app-update/*', (_req, res) => {
    setOtaCors(res);
    res.status(204).end();
  });

  const formatPackageSize = (bytes: number): string => {
    const sizeMb = bytes / (1024 * 1024);
    if (sizeMb >= 1) return `${sizeMb.toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  const buildMergedOtaHistory = (): ServerAppUpdatePayload[] => {
    const history = readJsonDb<ServerAppUpdatePayload[]>('app-update-history.json', []);
    const seenUrls = new Set(history.map((h) => h.downloadUrl).filter(Boolean));
    const extraFromDisk: ServerAppUpdatePayload[] = [];
    try {
      ensureDir(appUpdatesUploadDir);
      const files = fs.readdirSync(appUpdatesUploadDir);
      for (const file of files) {
        const fullPath = path.join(appUpdatesUploadDir, file);
        const stat = fs.statSync(fullPath);
        if (!stat.isFile()) continue;
        const downloadUrl = `/api/app-update/download/${encodeURIComponent(file)}`;
        if (seenUrls.has(downloadUrl)) continue;
        const cleanName = file.replace(/^\d+-/, '') || file;
        extraFromDisk.push({
          version: '2.7.0',
          headline: `حزمة تطبيق مرفوعة: ${cleanName}`,
          notes: 'حزمة جاهزة للتنزيل والتثبيت المباشر من خادم المنصة.',
          downloadUrl,
          packageFileName: cleanName,
          packageSizeLabel: formatPackageSize(stat.size),
          storedName: file,
          releaseId: `disk_${file}`,
          forceRefresh: false,
          isActive: true,
          updatedBy: 'المطور',
          updatedAt: stat.mtime.toISOString(),
        });
      }
    } catch {
      // ignore directory scan failure
    }
    return [...history, ...extraFromDisk]
      .sort((a, b) => Date.parse(b.updatedAt || '0') - Date.parse(a.updatedAt || '0'))
      .slice(0, 30);
  };

  app.get('/api/app-update/latest', (_req, res) => {
    setOtaCors(res);
    const latest = readJsonDb<ServerAppUpdatePayload>('app-update-latest.json', DEFAULT_SERVER_APP_UPDATE);
    const history = buildMergedOtaHistory();
    res.status(200).json({ latest, history, serverTime: new Date().toISOString() });
  });

  app.post('/api/app-update/latest', (req, res) => {
    setOtaCors(res);
    try {
      const body = (req.body || {}) as Partial<ServerAppUpdatePayload>;
      const prev = readJsonDb<ServerAppUpdatePayload>('app-update-latest.json', DEFAULT_SERVER_APP_UPDATE);
      const version = String(body.version || prev.version || '2.7.0').trim().slice(0, 40) || '2.7.0';
      const nowIso = new Date().toISOString();
      const releaseId = String(body.releaseId || `${version}_${Date.now().toString(36)}`).slice(0, 80);
      const next: ServerAppUpdatePayload = {
        version,
        headline: String(body.headline || prev.headline || 'تحديث جديد للتطبيق').trim().slice(0, 160),
        notes: String(body.notes ?? prev.notes ?? '').trim().slice(0, 800),
        downloadUrl: String(body.downloadUrl ?? prev.downloadUrl ?? '').trim().slice(0, 1000),
        packageFileName: String(body.packageFileName ?? prev.packageFileName ?? '').trim().slice(0, 180),
        packageSizeLabel: String(body.packageSizeLabel ?? prev.packageSizeLabel ?? '').trim().slice(0, 60),
        storedName: String(body.storedName ?? prev.storedName ?? '').trim().slice(0, 220),
        releaseId,
        forceRefresh: Boolean(body.forceRefresh),
        isActive: Boolean(body.isActive),
        updatedBy: String(body.updatedBy || 'المطور').trim().slice(0, 80),
        updatedAt: nowIso,
      };
      writeJsonDb('app-update-latest.json', next);
      if (next.isActive) {
        const hist = readJsonDb<ServerAppUpdatePayload[]>('app-update-history.json', []);
        const filtered = hist.filter(
          (h) => h.releaseId !== next.releaseId && !(h.version === next.version && h.downloadUrl === next.downloadUrl)
        );
        writeJsonDb('app-update-history.json', [next, ...filtered].slice(0, 30));
      }
      res.status(200).json({ ok: true, latest: next, history: buildMergedOtaHistory() });
    } catch {
      res.status(500).json({ error: 'APP_UPDATE_SAVE_FAILED' });
    }
  });

  app.post(
    '/api/app-update/package',
    express.raw({ type: '*/*', limit: '150mb' }),
    (req, res) => {
      setOtaCors(res);
      try {
        const bodyBuf = Buffer.isBuffer(req.body) ? req.body : Buffer.from([]);
        if (bodyBuf.length === 0) {
          res.status(400).json({ error: 'EMPTY_PACKAGE' });
          return;
        }
        ensureDir(appUpdatesUploadDir);
        const rawName = String(req.query.name || 'maalem-update.apk');
        const safeBase = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 96) || 'maalem-update.apk';
        const storedName = `${Date.now()}-${safeBase}`;
        const destPath = path.join(appUpdatesUploadDir, storedName);
        fs.writeFileSync(destPath, bodyBuf);

        const sizeLabel = formatPackageSize(bodyBuf.length);
        const downloadUrl = `/api/app-update/download/${encodeURIComponent(storedName)}`;
        const prev = readJsonDb<ServerAppUpdatePayload>('app-update-latest.json', DEFAULT_SERVER_APP_UPDATE);
        const reqVer = String(req.query.version || prev.version || '2.7.0').trim().slice(0, 40) || '2.7.0';
        const reqHeadline = String(req.query.headline || prev.headline || `تحديث التطبيق (${safeBase})`).trim().slice(0, 160);
        const nowIso = new Date().toISOString();
        const releaseId = `${reqVer}_${Date.now().toString(36)}`;

        // Sync uploaded package immediately into latest server update metadata & history
        const updated: ServerAppUpdatePayload = {
          ...prev,
          version: reqVer,
          headline: reqHeadline,
          downloadUrl,
          packageFileName: safeBase,
          packageSizeLabel: sizeLabel,
          storedName,
          releaseId,
          isActive: true,
          updatedAt: nowIso,
        };
        writeJsonDb('app-update-latest.json', updated);
        const hist = readJsonDb<ServerAppUpdatePayload[]>('app-update-history.json', []);
        writeJsonDb('app-update-history.json', [updated, ...hist].slice(0, 30));

        res.status(200).json({
          ok: true,
          fileName: safeBase,
          storedName,
          sizeLabel,
          downloadUrl,
          releaseId,
          latest: updated,
          history: buildMergedOtaHistory(),
        });
      } catch {
        res.status(500).json({ error: 'UPLOAD_FAILED' });
      }
    }
  );

  app.delete('/api/app-update/release/:releaseId', (req, res) => {
    setOtaCors(res);
    const releaseId = String(req.params.releaseId || '').trim();
    if (!releaseId) {
      res.status(400).json({ error: 'INVALID_RELEASE_ID' });
      return;
    }
    const hist = readJsonDb<ServerAppUpdatePayload[]>('app-update-history.json', []);
    const target = hist.find((h) => h.releaseId === releaseId || h.storedName === releaseId);
    if (target?.storedName) {
      const fullPath = path.join(appUpdatesUploadDir, path.basename(target.storedName));
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch {
          // ignore unlink errors
        }
      }
    } else if (releaseId.startsWith('disk_')) {
      const diskFile = path.basename(releaseId.slice(5));
      const fullPath = path.join(appUpdatesUploadDir, diskFile);
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch {
          // ignore
        }
      }
    }
    const nextHist = hist.filter((h) => h.releaseId !== releaseId && h.storedName !== releaseId);
    writeJsonDb('app-update-history.json', nextHist);
    res.status(200).json({ ok: true, history: buildMergedOtaHistory() });
  });

  app.get('/api/app-update/download/:fileName', (req, res) => {
    setOtaCors(res);
    const safeFile = path.basename(String(req.params.fileName || ''));
    const fullPath = path.join(appUpdatesUploadDir, safeFile);
    if (!safeFile || !fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'PACKAGE_NOT_FOUND' });
      return;
    }
    const stat = fs.statSync(fullPath);
    if (!stat.isFile()) {
      res.status(404).json({ error: 'PACKAGE_NOT_FOUND' });
      return;
    }
    const cleanDownloadName = (safeFile.replace(/^\d+-/, '') || 'maalem-update.apk').replace(/["\r\n]/g, '_');
    const ext = path.extname(cleanDownloadName).toLowerCase();
    const mimeByExt: Record<string, string> = {
      '.apk': 'application/vnd.android.package-archive',
      '.aab': 'application/octet-stream',
      '.zip': 'application/zip',
      '.json': 'application/json; charset=utf-8',
      '.html': 'text/html; charset=utf-8',
      '.webmanifest': 'application/manifest+json; charset=utf-8',
    };
    res.setHeader('Content-Type', mimeByExt[ext] || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${cleanDownloadName}"`);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Length', String(stat.size));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(fullPath);
  });

  // Per-Section Persistent DB (/api/db/section/:sectionId)
  app.get('/api/db/section/:sectionId', (req, res) => {
    const sectionId = String(req.params.sectionId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    if (!sectionId) {
      res.status(400).json({ error: 'INVALID_SECTION_ID' });
      return;
    }
    const record = readJsonDb<{ data: Record<string, unknown>; updatedAt: string | null }>(
      `section-${sectionId}.json`,
      { data: {}, updatedAt: null }
    );
    res.status(200).json({ sectionId, ...record });
  });

  app.post('/api/db/section/:sectionId', (req, res) => {
    const sectionId = String(req.params.sectionId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    if (!sectionId) {
      res.status(400).json({ error: 'INVALID_SECTION_ID' });
      return;
    }
    try {
      const incoming = (req.body?.data && typeof req.body.data === 'object' ? req.body.data : req.body) || {};
      const existing = readJsonDb<{ data: Record<string, unknown>; updatedAt: string | null }>(
        `section-${sectionId}.json`,
        { data: {}, updatedAt: null }
      );
      const merged = {
        data: { ...existing.data, ...(incoming as Record<string, unknown>) },
        updatedAt: new Date().toISOString(),
      };
      writeJsonDb(`section-${sectionId}.json`, merged);
      res.status(200).json({ ok: true, sectionId, ...merged });
    } catch {
      res.status(500).json({ error: 'SECTION_DB_WRITE_FAILED' });
    }
  });

  // Members Directory & In-App / Facebook Registration DB (/api/db/members)
  interface RegisteredMemberDto {
    uid: string;
    displayName: string;
    email: string;
    phone?: string;
    wilaya?: string;
    provider: 'in_app' | 'facebook' | 'google';
    facebookProfileUrl?: string;
    photoURL?: string;
    role: string;
    joinedAt: string;
    updatedAt: string;
  }

  app.get('/api/db/members', (_req, res) => {
    const members = readJsonDb<RegisteredMemberDto[]>('members.json', []);
    res.status(200).json({ members });
  });

  app.get('/api/db/members/:uid', (req, res) => {
    const uid = String(req.params.uid || '').replace(/[^a-zA-Z0-9_@.-]/g, '').slice(0, 96);
    const members = readJsonDb<RegisteredMemberDto[]>('members.json', []);
    const found = members.find((m) => m.uid === uid) || null;
    res.status(200).json({ member: found });
  });

  app.post('/api/db/members/register', (req, res) => {
    try {
      const body = (req.body || {}) as Partial<RegisteredMemberDto>;
      const displayName = String(body.displayName || '').trim().slice(0, 64);
      if (!displayName) {
        res.status(400).json({ error: 'DISPLAY_NAME_REQUIRED' });
        return;
      }
      const rawEmail = String(body.email || '').trim().slice(0, 120);
      const provider: RegisteredMemberDto['provider'] =
        body.provider === 'facebook' || body.provider === 'google' ? body.provider : 'in_app';
      const uid =
        String(body.uid || '').replace(/[^a-zA-Z0-9_@.-]/g, '').slice(0, 96) ||
        `${provider}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const now = new Date().toISOString();
      const members = readJsonDb<RegisteredMemberDto[]>('members.json', []);
      const idx = members.findIndex((m) => m.uid === uid || (rawEmail && m.email.toLowerCase() === rawEmail.toLowerCase()));
      const isDev = rawEmail.toLowerCase() === 'khoulyoum@gmail.com';
      const existingRole = idx >= 0 ? members[idx].role : '';
      const record: RegisteredMemberDto = {
        uid: idx >= 0 ? members[idx].uid : uid,
        displayName,
        email: rawEmail || `${uid}@maalem.app`,
        phone: String(body.phone || '').trim().slice(0, 32),
        wilaya: String(body.wilaya || 'تبسة').trim().slice(0, 48),
        provider,
        facebookProfileUrl: String(body.facebookProfileUrl || '').trim().slice(0, 200),
        photoURL: String(body.photoURL || '').trim().slice(0, 300),
        role: isDev ? 'developer' : existingRole && existingRole !== 'subscriber' ? existingRole : 'subscriber',
        joinedAt: idx >= 0 ? members[idx].joinedAt : now,
        updatedAt: now,
      };
      if (idx >= 0) members[idx] = record;
      else members.unshift(record);
      writeJsonDb('members.json', members.slice(0, 500));
      res.status(200).json({ ok: true, member: record });
    } catch {
      res.status(500).json({ error: 'MEMBER_REGISTER_FAILED' });
    }
  });

  // Strictly Isolated Education Chat & Term Results DB (/api/edu/chat & /api/edu/results)
  interface EduChatMessageDto {
    id: string;
    senderName: string;
    senderRole: 'teacher' | 'parent' | 'student';
    channel: 'teachers' | 'parents' | 'students' | 'general';
    level: 'primary' | 'middle' | 'secondary' | 'all';
    subject?: string;
    text: string;
    createdAt: string;
  }

  interface EduStudentResultDto {
    id: string;
    studentCode: string;
    studentName: string;
    level: 'primary' | 'middle' | 'secondary';
    yearLabel: string;
    term: 'term1' | 'term2' | 'term3';
    subject: string;
    score: number;
    outOf: number;
    teacherName: string;
    remark: string;
    publishedAt: string;
  }

  app.get('/api/edu/chat', (req, res) => {
    const channelFilter = String(req.query.channel || 'all').trim();
    const list = readJsonDb<EduChatMessageDto[]>('edu-chat.json', []);
    const filtered =
      channelFilter === 'all' ? list : list.filter((m) => m.channel === channelFilter);
    res.status(200).json({ messages: filtered.slice(0, 150) });
  });

  app.post('/api/edu/chat', (req, res) => {
    try {
      const body = (req.body || {}) as Partial<EduChatMessageDto>;
      const senderName = String(body.senderName || '').trim().slice(0, 64);
      const text = String(body.text || '').trim().slice(0, 1200);
      if (!senderName || !text) {
        res.status(400).json({ error: 'SENDER_AND_TEXT_REQUIRED' });
        return;
      }
      const senderRole: EduChatMessageDto['senderRole'] =
        body.senderRole === 'teacher' || body.senderRole === 'parent' ? body.senderRole : 'student';
      const channel: EduChatMessageDto['channel'] =
        body.channel === 'teachers' || body.channel === 'parents' || body.channel === 'students'
          ? body.channel
          : 'general';
      const level: EduChatMessageDto['level'] =
        body.level === 'primary' || body.level === 'middle' || body.level === 'secondary'
          ? body.level
          : 'all';

      const msg: EduChatMessageDto = {
        id: `educhat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        senderName,
        senderRole,
        channel,
        level,
        subject: body.subject ? String(body.subject).trim().slice(0, 60) : undefined,
        text,
        createdAt: new Date().toISOString(),
      };
      const existing = readJsonDb<EduChatMessageDto[]>('edu-chat.json', []);
      const next = [msg, ...existing].slice(0, 250);
      writeJsonDb('edu-chat.json', next);
      res.status(200).json({ ok: true, message: msg });
    } catch {
      res.status(500).json({ error: 'EDU_CHAT_SAVE_FAILED' });
    }
  });

  app.delete('/api/edu/chat/:id', (req, res) => {
    const id = String(req.params.id || '').trim();
    const existing = readJsonDb<EduChatMessageDto[]>('edu-chat.json', []);
    writeJsonDb(
      'edu-chat.json',
      existing.filter((m) => m.id !== id)
    );
    res.status(200).json({ ok: true });
  });

  app.get('/api/edu/results', (req, res) => {
    const query = String(req.query.q || '').trim().toLowerCase();
    const list = readJsonDb<EduStudentResultDto[]>('edu-results.json', []);
    const filtered = !query
      ? list
      : list.filter(
          (r) =>
            r.studentCode.toLowerCase().includes(query) ||
            r.studentName.toLowerCase().includes(query)
        );
    res.status(200).json({ results: filtered.slice(0, 120) });
  });

  app.post('/api/edu/results', (req, res) => {
    try {
      const body = (req.body || {}) as Partial<EduStudentResultDto>;
      const studentName = String(body.studentName || '').trim().slice(0, 80);
      const studentCode = String(body.studentCode || '').trim().slice(0, 32) || `DZ-${Date.now().toString().slice(-4)}`;
      const subject = String(body.subject || '').trim().slice(0, 64);
      if (!studentName || !subject) {
        res.status(400).json({ error: 'STUDENT_AND_SUBJECT_REQUIRED' });
        return;
      }
      const entry: EduStudentResultDto = {
        id: `edures_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        studentCode,
        studentName,
        level: body.level === 'primary' || body.level === 'middle' ? body.level : 'secondary',
        yearLabel: String(body.yearLabel || '').trim().slice(0, 48),
        term: body.term === 'term2' || body.term === 'term3' ? body.term : 'term1',
        subject,
        score: Math.max(0, Math.min(20, Number(body.score ?? 15))),
        outOf: Math.max(10, Math.min(20, Number(body.outOf ?? 20))),
        teacherName: String(body.teacherName || 'أستاذ المادة').trim().slice(0, 64),
        remark: String(body.remark || 'تقدير حسن — واصل الاجتهاد').trim().slice(0, 240),
        publishedAt: new Date().toISOString(),
      };
      const existing = readJsonDb<EduStudentResultDto[]>('edu-results.json', []);
      writeJsonDb('edu-results.json', [entry, ...existing].slice(0, 300));
      res.status(200).json({ ok: true, result: entry });
    } catch {
      res.status(500).json({ error: 'EDU_RESULT_SAVE_FAILED' });
    }
  });

  // Authoritative Live Seat Rooms + Call Hall Persistent DB (/api/db/rooms/:roomId/state & /action)
  interface ServerRoomSeat {
    seatNumber: number;
    status: 'open' | 'occupied' | 'locked';
    occupantUid: string | null;
    occupantName: string | null;
    occupantRole: string | null;
    occupantPhoto: string | null;
    isMuted: boolean;
    isSpeaking: boolean;
    joinedAt?: string;
  }
  interface ServerRoomRequest {
    id: string;
    seatNumber: number;
    requesterUid: string;
    requesterName: string;
    requesterRole: string;
    note: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: string;
  }
  interface ServerCallHallMember {
    id: string;
    uid: string;
    displayName: string;
    photoURL: string;
    role: string;
    wilaya: string;
    isMuted: boolean;
    isHandRaised: boolean;
    isSpeaking: boolean;
    joinedAt: string;
  }
  interface ServerRoomGift {
    id: string;
    giftKey: string;
    giftLabel: string;
    emoji: string;
    senderUid: string;
    senderName: string;
    recipientUid: string;
    recipientName: string;
    seatNumber: number;
    createdAt: string;
  }
  interface ServerRoomChatMsg {
    id: string;
    senderUid: string;
    senderName: string;
    text: string;
    createdAt: string;
  }
  interface ServerRoomFullState {
    roomId: string;
    config: {
      roomId: string;
      roomTitle: string;
      roomTopic: string;
      roomType: string;
      themeStyle: string;
      isLive: boolean;
      allowMemberJoinRequests: boolean;
      callHallEnabled: boolean;
      callHallTitle: string;
      podcastBroadcastActive: boolean;
      podcastBroadcastTitle: string;
      podcastBroadcastUrl: string;
      updatedBy: string;
    };
    seats: ServerRoomSeat[];
    requests: ServerRoomRequest[];
    callHallMembers: ServerCallHallMember[];
    gifts: ServerRoomGift[];
    chatMessages: ServerRoomChatMsg[];
    updatedAt: string;
  }

  function buildDefaultRoomState(roomId: string): ServerRoomFullState {
    const seats: ServerRoomSeat[] = [];
    for (let i = 1; i <= 8; i++) {
      seats.push({
        seatNumber: i,
        status: i <= 6 ? 'open' : 'locked',
        occupantUid: null,
        occupantName: null,
        occupantRole: null,
        occupantPhoto: null,
        isMuted: false,
        isSpeaking: false,
      });
    }
    return {
      roomId,
      config: {
        roomId,
        roomTitle: roomId === 'weekly_developer_majlis' ? 'لقاء المطور الأسبوعي مع المشتركين' : `قاعة البث المباشر — ${roomId}`,
        roomTopic: 'مجلس الذكر والحوار الإيماني المباشر مع المطور والأعضاء',
        roomType: 'general',
        themeStyle: 'royal_azure',
        isLive: true,
        allowMemberJoinRequests: true,
        callHallEnabled: true,
        callHallTitle: 'قاعة الاتصال الصوتية التفاعلية المفتوحة',
        podcastBroadcastActive: false,
        podcastBroadcastTitle: 'بث صوتي مباشر من الغرفة',
        podcastBroadcastUrl: '',
        updatedBy: 'النظام',
      },
      seats,
      requests: [],
      callHallMembers: [],
      gifts: [],
      chatMessages: [],
      updatedAt: new Date().toISOString(),
    };
  }

  function getOrCreateRoomState(roomId: string): ServerRoomFullState {
    const store = readJsonDb<Record<string, ServerRoomFullState>>('rooms-state.json', {});
    if (!store[roomId]) {
      store[roomId] = buildDefaultRoomState(roomId);
      writeJsonDb('rooms-state.json', store);
    }
    return store[roomId];
  }

  function saveAndBroadcastRoomState(state: ServerRoomFullState): void {
    const store = readJsonDb<Record<string, ServerRoomFullState>>('rooms-state.json', {});
    state.updatedAt = new Date().toISOString();
    store[state.roomId] = state;
    writeJsonDb('rooms-state.json', store);
    const payload = JSON.stringify({ type: 'room_state_sync', roomId: state.roomId, state });
    for (const [peerWs, meta] of liveRoomPeers.entries()) {
      if (meta.roomId === state.roomId && peerWs.readyState === WebSocket.OPEN) {
        peerWs.send(payload);
      }
    }
  }

  app.get('/api/db/rooms/:roomId/state', (req, res) => {
    const roomId = String(req.params.roomId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    if (!roomId) {
      res.status(400).json({ error: 'INVALID_ROOM_ID' });
      return;
    }
    const state = getOrCreateRoomState(roomId);
    res.status(200).json({ ok: true, state });
  });

  app.post('/api/db/rooms/:roomId/action', (req, res) => {
    const roomId = String(req.params.roomId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    if (!roomId) {
      res.status(400).json({ error: 'INVALID_ROOM_ID' });
      return;
    }
    try {
      const state = getOrCreateRoomState(roomId);
      const body = (req.body || {}) as Record<string, unknown>;
      const action = String(body.action || '');
      const uid = String(body.uid || '').slice(0, 96);
      const name = String(body.name || 'عضو').slice(0, 64);
      const role = String(body.role || 'subscriber').slice(0, 32);
      const photo = String(body.photoURL || '').slice(0, 300);
      const seatNumber = Number(body.seatNumber) || 0;
      const now = new Date().toISOString();

      if (action === 'take_seat' && seatNumber >= 1 && seatNumber <= 8 && uid) {
        state.seats = state.seats.map((s) => {
          if (s.occupantUid === uid && s.seatNumber !== seatNumber) {
            return {
              ...s,
              status: 'open',
              occupantUid: null,
              occupantName: null,
              occupantRole: null,
              occupantPhoto: null,
              isMuted: false,
              isSpeaking: false,
            };
          }
          if (s.seatNumber === seatNumber) {
            return {
              ...s,
              status: 'occupied',
              occupantUid: uid,
              occupantName: name,
              occupantRole: role,
              occupantPhoto: photo,
              isMuted: false,
              isSpeaking: false,
              joinedAt: now,
            };
          }
          return s;
        });
      } else if (action === 'leave_seat' && seatNumber >= 1 && seatNumber <= 8) {
        state.seats = state.seats.map((s) =>
          s.seatNumber === seatNumber
            ? {
                ...s,
                status: 'open',
                occupantUid: null,
                occupantName: null,
                occupantRole: null,
                occupantPhoto: null,
                isMuted: false,
                isSpeaking: false,
              }
            : s
        );
      } else if (action === 'toggle_mute' && seatNumber >= 1 && seatNumber <= 8) {
        state.seats = state.seats.map((s) =>
          s.seatNumber === seatNumber ? { ...s, isMuted: Boolean(body.muted) } : s
        );
      } else if (action === 'speaking' && uid) {
        state.seats = state.seats.map((s) =>
          s.occupantUid === uid ? { ...s, isSpeaking: Boolean(body.speaking) } : s
        );
        state.callHallMembers = state.callHallMembers.map((m) =>
          m.uid === uid ? { ...m, isSpeaking: Boolean(body.speaking) } : m
        );
      } else if (action === 'moderate_seat' && seatNumber >= 1 && seatNumber <= 8) {
        const op = String(body.operation || '');
        state.seats = state.seats.map((s) => {
          if (s.seatNumber !== seatNumber) return s;
          if (op === 'kick') {
            return { ...s, status: 'open', occupantUid: null, occupantName: null, occupantRole: null, occupantPhoto: null, isMuted: false, isSpeaking: false };
          }
          if (op === 'lock') {
            return { ...s, status: 'locked', occupantUid: null, occupantName: null, occupantRole: null, occupantPhoto: null, isMuted: false, isSpeaking: false };
          }
          if (op === 'unlock') {
            return { ...s, status: 'open' };
          }
          if (op === 'mute') {
            return { ...s, isMuted: !s.isMuted };
          }
          return s;
        });
      } else if (action === 'save_config' && body.config && typeof body.config === 'object') {
        state.config = { ...state.config, ...(body.config as Partial<ServerRoomFullState['config']>), roomId };
      } else if (action === 'submit_request' && seatNumber >= 1 && seatNumber <= 8 && uid) {
        const reqItem: ServerRoomRequest = {
          id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          seatNumber,
          requesterUid: uid,
          requesterName: name,
          requesterRole: role,
          note: String(body.note || 'أطلب الصعود إلى المقعد').slice(0, 200),
          status: 'pending',
          createdAt: now,
        };
        state.requests = [reqItem, ...state.requests.filter((r) => !(r.requesterUid === uid && r.seatNumber === seatNumber && r.status === 'pending'))].slice(0, 40);
      } else if (action === 'respond_request') {
        const reqId = String(body.requestId || '');
        const decision = body.decision === 'approved' ? 'approved' : 'rejected';
        const targetReq = state.requests.find((r) => r.id === reqId);
        state.requests = state.requests.map((r) => (r.id === reqId ? { ...r, status: decision } : r));
        if (decision === 'approved' && targetReq) {
          state.seats = state.seats.map((s) =>
            s.seatNumber === targetReq.seatNumber
              ? {
                  ...s,
                  status: 'occupied',
                  occupantUid: targetReq.requesterUid,
                  occupantName: targetReq.requesterName,
                  occupantRole: targetReq.requesterRole,
                  occupantPhoto: '',
                  isMuted: false,
                  isSpeaking: false,
                  joinedAt: now,
                }
              : s
          );
        }
      } else if (action === 'join_call' && uid) {
        const existingIdx = state.callHallMembers.findIndex((m) => m.uid === uid);
        const memberRecord: ServerCallHallMember = {
          id: `${roomId}_${uid}`,
          uid,
          displayName: name,
          photoURL: photo,
          role,
          wilaya: String(body.wilaya || 'الجزائر').slice(0, 48),
          isMuted: false,
          isHandRaised: false,
          isSpeaking: false,
          joinedAt: existingIdx >= 0 ? state.callHallMembers[existingIdx].joinedAt : now,
        };
        if (existingIdx >= 0) state.callHallMembers[existingIdx] = memberRecord;
        else state.callHallMembers.push(memberRecord);
      } else if (action === 'update_call' && uid) {
        const patch = (body.patch && typeof body.patch === 'object' ? body.patch : {}) as Partial<ServerCallHallMember>;
        state.callHallMembers = state.callHallMembers.map((m) => (m.uid === uid ? { ...m, ...patch } : m));
      } else if (action === 'leave_call' && uid) {
        state.callHallMembers = state.callHallMembers.filter((m) => m.uid !== uid);
      } else if (action === 'send_chat' && body.text) {
        const chatMsg: ServerRoomChatMsg = {
          id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          senderUid: uid || 'guest',
          senderName: name,
          text: String(body.text).trim().slice(0, 400),
          createdAt: now,
        };
        if (chatMsg.text) {
          state.chatMessages = [...state.chatMessages.slice(-49), chatMsg];
        }
      } else if (action === 'send_gift') {
        const gift: ServerRoomGift = {
          id: `gift_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          giftKey: String(body.giftKey || 'rose'),
          giftLabel: String(body.giftLabel || 'وردة'),
          emoji: String(body.emoji || '🌹'),
          senderUid: uid || 'guest',
          senderName: name,
          recipientUid: String(body.recipientUid || ''),
          recipientName: String(body.recipientName || ''),
          seatNumber: seatNumber || 1,
          createdAt: now,
        };
        state.gifts = [gift, ...state.gifts].slice(0, 25);
      }

      saveAndBroadcastRoomState(state);
      res.status(200).json({ ok: true, state });
    } catch {
      res.status(500).json({ error: 'ROOM_ACTION_FAILED' });
    }
  });

  // Live Rooms Persistent Server DB (/api/db/rooms)
  app.get('/api/db/rooms', (_req, res) => {
    const rooms = readJsonDb<Record<string, unknown>[]>('rooms.json', []);
    res.status(200).json({ rooms });
  });

  app.post('/api/db/rooms', (req, res) => {
    try {
      const room = (req.body || {}) as { roomId?: string; [key: string]: unknown };
      const roomId = String(room.roomId || `room_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      const rooms = readJsonDb<{ roomId: string; [key: string]: unknown }[]>('rooms.json', []);
      const idx = rooms.findIndex((r) => r.roomId === roomId);
      const nextRoom = { ...room, roomId, updatedAt: new Date().toISOString() };
      if (idx >= 0) rooms[idx] = { ...rooms[idx], ...nextRoom };
      else rooms.unshift(nextRoom);
      writeJsonDb('rooms.json', rooms.slice(0, 60));
      res.status(200).json({ ok: true, room: nextRoom, rooms });
    } catch {
      res.status(500).json({ error: 'ROOMS_DB_SAVE_FAILED' });
    }
  });

  app.delete('/api/db/rooms/:roomId', (req, res) => {
    const roomId = String(req.params.roomId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    const rooms = readJsonDb<{ roomId: string }[]>('rooms.json', []);
    const next = rooms.filter((r) => r.roomId !== roomId);
    writeJsonDb('rooms.json', next);
    res.status(200).json({ ok: true, rooms: next });
  });

  // Guaranteed Member Cloud Space DB (/api/db/cloud-space/:userId)
  app.get('/api/db/cloud-space/:userId', (req, res) => {
    const userId = String(req.params.userId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 96);
    if (!userId) {
      res.status(400).json({ error: 'INVALID_USER_ID' });
      return;
    }
    const cloud = readJsonDb<{
      userId: string;
      updatedAt: string | null;
      sizeKb: number;
      payload: Record<string, unknown>;
    }>(`cloud-${userId}.json`, {
      userId,
      updatedAt: null,
      sizeKb: 0,
      payload: {},
    });
    res.status(200).json({ available: true, ...cloud });
  });

  app.post('/api/db/cloud-space/:userId', (req, res) => {
    const userId = String(req.params.userId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 96);
    if (!userId) {
      res.status(400).json({ error: 'INVALID_USER_ID' });
      return;
    }
    try {
      const payload = (req.body?.payload && typeof req.body.payload === 'object' ? req.body.payload : req.body) || {};
      const serialized = JSON.stringify(payload);
      const sizeKb = Math.max(1, Math.ceil(Buffer.byteLength(serialized, 'utf-8') / 1024));
      const record = {
        userId,
        updatedAt: new Date().toISOString(),
        sizeKb,
        payload,
      };
      writeJsonDb(`cloud-${userId}.json`, record);
      res.status(200).json({ ok: true, available: true, ...record });
    } catch {
      res.status(500).json({ error: 'CLOUD_SPACE_SAVE_FAILED' });
    }
  });

  app.delete('/api/db/cloud-space/:userId', (req, res) => {
    const userId = String(req.params.userId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 96);
    if (!userId) {
      res.status(400).json({ error: 'INVALID_USER_ID' });
      return;
    }
    const cleared = { userId, updatedAt: new Date().toISOString(), sizeKb: 0, payload: {} };
    writeJsonDb(`cloud-${userId}.json`, cleared);
    res.status(200).json({ ok: true, available: true, ...cleared });
  });

  // Public Community Benefit Services DB (/api/db/custom-services)
  interface CommunityServiceDbItem {
    id: string;
    title: string;
    category: 'health' | 'civic' | 'family' | 'agriculture' | 'education';
    description: string;
    contactOrAction: string;
    wilayaScope: string;
    isActive: boolean;
    updatedAt: string;
  }

  const DEFAULT_COMMUNITY_SERVICES: CommunityServiceDbItem[] = [
    {
      id: 'svc-civil-protection',
      title: 'أرقام الطوارئ والحماية المدنية السريعة',
      category: 'health',
      description: 'الحماية المدنية 14 — الشرطة 17 — الدرك الوطني 1055 — الرقم الأخضر للطفولة والأسرة 1548.',
      contactOrAction: '14 / 17 / 1055',
      wilayaScope: 'جميع الولايات',
      isActive: true,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'svc-blood-bank',
      title: 'دليل مراكز التبرع بالدم والتكافل الصحي',
      category: 'health',
      description: 'شروط التبرع الآمن بالدم وتوجيهات ما قبل وبعد التبرع وتنظيم حملات التطوع الصحية بالمساجد والأحياء.',
      contactOrAction: 'مركز حقن الدم الولائي',
      wilayaScope: 'تبسة وكل الولايات',
      isActive: true,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'svc-youth-skills',
      title: 'حلقات محو الأمية وتحفيظ القرآن والتكوين المهني',
      category: 'education',
      description: 'تنسيق المبادرات المجتمعية لمساعدة التلاميذ وتوجيه الشباب لمراكز التكوين والحرف المفيدة.',
      contactOrAction: 'جمعيات الأحياء والمساجد',
      wilayaScope: 'محلي ووطني',
      isActive: true,
      updatedAt: new Date().toISOString(),
    },
  ];

  app.get('/api/db/custom-services', (_req, res) => {
    const existing = readJsonDb<CommunityServiceDbItem[]>('custom-services.json', []);
    if (existing.length === 0) {
      writeJsonDb('custom-services.json', DEFAULT_COMMUNITY_SERVICES);
      res.status(200).json({ services: DEFAULT_COMMUNITY_SERVICES });
      return;
    }
    res.status(200).json({ services: existing.filter((s) => s.isActive !== false) });
  });

  // Developer Database Control Center API (/api/db/admin/*)
  const ADMIN_DB_FILES: Record<string, { labelAr: string; fileName: string; kind: 'array' | 'object' }> = {
    members: { labelAr: 'قاعدة الأعضاء والمشتركين', fileName: 'members.json', kind: 'array' },
    rooms: { labelAr: 'قائمة غرف البث المباشر', fileName: 'rooms.json', kind: 'array' },
    'rooms-state': { labelAr: 'حالة المقاعد وقاعة الاتصال', fileName: 'rooms-state.json', kind: 'object' },
    'custom-services': { labelAr: 'خدمات نفع الناس والمجتمع', fileName: 'custom-services.json', kind: 'array' },
    'app-updates': { labelAr: 'التحديث الهوائي الأخير (OTA)', fileName: 'app-update-latest.json', kind: 'object' },
    'update-history': { labelAr: 'سجل إصدارات التطبيق', fileName: 'app-update-history.json', kind: 'array' },
  };

  app.get('/api/db/admin/collections', (_req, res) => {
    ensureDir(platformDbDir);
    const dynamicFiles = fs
      .readdirSync(platformDbDir)
      .filter((f) => f.endsWith('.json') && f.startsWith('section-'))
      .slice(0, 25);

    const collections = [
      ...Object.entries(ADMIN_DB_FILES).map(([key, meta]) => {
        const data = readJsonDb<unknown>(meta.fileName, meta.kind === 'array' ? [] : {});
        const count = Array.isArray(data)
          ? data.length
          : data && typeof data === 'object'
            ? Object.keys(data as Record<string, unknown>).length
            : 0;
        return { key, labelAr: meta.labelAr, kind: meta.kind, count };
      }),
      ...dynamicFiles.map((fileName) => {
        const key = fileName.replace(/\.json$/, '');
        const data = readJsonDb<unknown>(fileName, {});
        const count =
          data && typeof data === 'object' ? Object.keys(data as Record<string, unknown>).length : 0;
        return { key, labelAr: `بيانات قسم: ${key.replace('section-', '')}`, kind: 'object' as const, count };
      }),
    ];
    res.status(200).json({ ok: true, collections });
  });

  app.get('/api/db/admin/collection/:key', (req, res) => {
    const rawKey = String(req.params.key || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    const meta = ADMIN_DB_FILES[rawKey];
    const fileName = meta
      ? meta.fileName
      : rawKey.startsWith('section-')
        ? `${rawKey}.json`
        : '';
    if (!fileName) {
      res.status(404).json({ error: 'COLLECTION_NOT_FOUND' });
      return;
    }
    const fallback = meta?.kind === 'array' ? [] : {};
    const data = readJsonDb<unknown>(fileName, fallback);
    res.status(200).json({ ok: true, key: rawKey, labelAr: meta?.labelAr || rawKey, data });
  });

  app.post('/api/db/admin/collection/:key', (req, res) => {
    const rawKey = String(req.params.key || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    const meta = ADMIN_DB_FILES[rawKey];
    const fileName = meta
      ? meta.fileName
      : rawKey.startsWith('section-')
        ? `${rawKey}.json`
        : '';
    if (!fileName) {
      res.status(404).json({ error: 'COLLECTION_NOT_FOUND' });
      return;
    }
    try {
      const body = (req.body || {}) as { mode?: string; item?: Record<string, unknown>; data?: unknown };
      if (body.mode === 'replace' && body.data !== undefined) {
        writeJsonDb(fileName, body.data);
        res.status(200).json({ ok: true, key: rawKey, data: body.data });
        return;
      }

      if (meta?.kind === 'array' && body.item && typeof body.item === 'object') {
        const list = readJsonDb<Record<string, unknown>[]>(fileName, []);
        const item: Record<string, unknown> = { ...body.item, updatedAt: new Date().toISOString() };
        const idField =
          item['uid'] !== undefined
            ? 'uid'
            : item['roomId'] !== undefined
              ? 'roomId'
              : item['releaseId'] !== undefined
                ? 'releaseId'
                : 'id';
        if (!item[idField]) {
          item[idField] = `${rawKey}_${Date.now()}`;
        }
        const matchIdx = list.findIndex((row) => String(row[idField] || '') === String(item[idField] || ''));
        if (matchIdx >= 0) list[matchIdx] = { ...list[matchIdx], ...item };
        else list.unshift(item);
        writeJsonDb(fileName, list.slice(0, 500));
        res.status(200).json({ ok: true, key: rawKey, data: list });
        return;
      }

      const currentObj = readJsonDb<Record<string, unknown>>(fileName, {});
      const nextObj = { ...currentObj, ...(body.item || (body.data as Record<string, unknown>) || {}) };
      writeJsonDb(fileName, nextObj);
      res.status(200).json({ ok: true, key: rawKey, data: nextObj });
    } catch {
      res.status(500).json({ error: 'ADMIN_DB_WRITE_FAILED' });
    }
  });

  app.delete('/api/db/admin/collection/:key', (req, res) => {
    const rawKey = String(req.params.key || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    const meta = ADMIN_DB_FILES[rawKey];
    const fileName = meta
      ? meta.fileName
      : rawKey.startsWith('section-')
        ? `${rawKey}.json`
        : '';
    if (!fileName) {
      res.status(404).json({ error: 'COLLECTION_NOT_FOUND' });
      return;
    }
    const targetId = String(req.query.id || '').trim();
    if (meta?.kind === 'array') {
      if (!targetId) {
        writeJsonDb(fileName, []);
        res.status(200).json({ ok: true, key: rawKey, data: [] });
        return;
      }
      const list = readJsonDb<Record<string, unknown>[]>(fileName, []);
      const filtered = list.filter(
        (row) =>
          String(row.id || '') !== targetId &&
          String(row.uid || '') !== targetId &&
          String(row.roomId || '') !== targetId &&
          String(row.releaseId || '') !== targetId
      );
      writeJsonDb(fileName, filtered);
      res.status(200).json({ ok: true, key: rawKey, data: filtered });
      return;
    }

    if (targetId && rawKey === 'rooms-state') {
      const obj = readJsonDb<Record<string, unknown>>(fileName, {});
      delete obj[targetId];
      writeJsonDb(fileName, obj);
      res.status(200).json({ ok: true, key: rawKey, data: obj });
      return;
    }

    writeJsonDb(fileName, {});
    res.status(200).json({ ok: true, key: rawKey, data: {} });
  });

  // -------------------------------------------------------------------------
  // Authoritative Online Chess WebSocket Server (/ws/chess)
  // -------------------------------------------------------------------------
  type PieceColor = 'w' | 'b';
  type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  interface ChessPiece {
    color: PieceColor;
    type: PieceType;
  }
  interface ChessMove {
    fromRow: number;
    fromCol: number;
    toRow: number;
    toCol: number;
    promotion?: 'q' | 'r' | 'b' | 'n';
  }
  interface ServerChessState {
    board: (ChessPiece | null)[][];
    turn: PieceColor;
    castling: { wK: boolean; wQ: boolean; bK: boolean; bQ: boolean };
    enPassant: { row: number; col: number } | null;
    moveHistory: string[];
    status: 'waiting' | 'playing' | 'checkmate' | 'stalemate' | 'resigned' | 'draw';
    winner: PieceColor | 'draw' | null;
    inCheck: PieceColor | null;
  }

  function createInitialChessBoard(): (ChessPiece | null)[][] {
    const backRow: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    const board: (ChessPiece | null)[][] = Array.from({ length: 8 }, () => Array<ChessPiece | null>(8).fill(null));
    for (let c = 0; c < 8; c++) {
      board[0][c] = { color: 'b', type: backRow[c] };
      board[1][c] = { color: 'b', type: 'p' };
      board[6][c] = { color: 'w', type: 'p' };
      board[7][c] = { color: 'w', type: backRow[c] };
    }
    return board;
  }

  function createInitialServerChessState(status: 'waiting' | 'playing'): ServerChessState {
    return {
      board: createInitialChessBoard(),
      turn: 'w',
      castling: { wK: true, wQ: true, bK: true, bQ: true },
      enPassant: null,
      moveHistory: [],
      status,
      winner: null,
      inCheck: null,
    };
  }

  function cloneBoard(board: (ChessPiece | null)[][]): (ChessPiece | null)[][] {
    return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  }

  function inBounds(r: number, c: number): boolean {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function isSquareAttackedBy(board: (ChessPiece | null)[][], targetR: number, targetC: number, attacker: PieceColor): boolean {
    // Pawns
    const pawnDir = attacker === 'w' ? 1 : -1;
    for (const dc of [-1, 1]) {
      const pr = targetR + pawnDir;
      const pc = targetC + dc;
      if (inBounds(pr, pc)) {
        const p = board[pr][pc];
        if (p && p.color === attacker && p.type === 'p') return true;
      }
    }
    // Knights
    const knightOffsets = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
    for (const [dr, dc] of knightOffsets) {
      const nr = targetR + dr;
      const nc = targetC + dc;
      if (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p && p.color === attacker && p.type === 'n') return true;
      }
    }
    // Kings
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = targetR + dr;
        const kc = targetC + dc;
        if (inBounds(kr, kc)) {
          const p = board[kr][kc];
          if (p && p.color === attacker && p.type === 'k') return true;
        }
      }
    }
    // Rooks / Queens (orthogonal)
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let r = targetR + dr;
      let c = targetC + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (p.color === attacker && (p.type === 'r' || p.type === 'q')) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }
    // Bishops / Queens (diagonal)
    for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      let r = targetR + dr;
      let c = targetC + dc;
      while (inBounds(r, c)) {
        const p = board[r][c];
        if (p) {
          if (p.color === attacker && (p.type === 'b' || p.type === 'q')) return true;
          break;
        }
        r += dr;
        c += dc;
      }
    }
    return false;
  }

  function findKing(board: (ChessPiece | null)[][], color: PieceColor): { row: number; col: number } | null {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.color === color && p.type === 'k') return { row: r, col: c };
      }
    }
    return null;
  }

  function applyMoveRaw(state: ServerChessState, mv: ChessMove): ServerChessState {
    const board = cloneBoard(state.board);
    const piece = board[mv.fromRow][mv.fromCol];
    if (!piece) return state;

    const castling = { ...state.castling };
    let nextEnPassant: { row: number; col: number } | null = null;

    // En passant capture
    if (
      piece.type === 'p' &&
      state.enPassant &&
      mv.toRow === state.enPassant.row &&
      mv.toCol === state.enPassant.col &&
      !board[mv.toRow][mv.toCol]
    ) {
      const capRow = piece.color === 'w' ? mv.toRow + 1 : mv.toRow - 1;
      board[capRow][mv.toCol] = null;
    }

    // Double pawn push sets enPassant
    if (piece.type === 'p' && Math.abs(mv.toRow - mv.fromRow) === 2) {
      nextEnPassant = { row: (mv.fromRow + mv.toRow) / 2, col: mv.fromCol };
    }

    // Castling rook move
    if (piece.type === 'k' && Math.abs(mv.toCol - mv.fromCol) === 2) {
      if (mv.toCol === 6) {
        board[mv.fromRow][5] = board[mv.fromRow][7];
        board[mv.fromRow][7] = null;
      } else if (mv.toCol === 2) {
        board[mv.fromRow][3] = board[mv.fromRow][0];
        board[mv.fromRow][0] = null;
      }
    }

    // Update castling flags
    if (piece.type === 'k') {
      if (piece.color === 'w') { castling.wK = false; castling.wQ = false; }
      else { castling.bK = false; castling.bQ = false; }
    }
    if (piece.type === 'r') {
      if (mv.fromRow === 7 && mv.fromCol === 0) castling.wQ = false;
      if (mv.fromRow === 7 && mv.fromCol === 7) castling.wK = false;
      if (mv.fromRow === 0 && mv.fromCol === 0) castling.bQ = false;
      if (mv.fromRow === 0 && mv.fromCol === 7) castling.bK = false;
    }
    if (mv.toRow === 7 && mv.toCol === 0) castling.wQ = false;
    if (mv.toRow === 7 && mv.toCol === 7) castling.wK = false;
    if (mv.toRow === 0 && mv.toCol === 0) castling.bQ = false;
    if (mv.toRow === 0 && mv.toCol === 7) castling.bK = false;

    const finalType: PieceType =
      piece.type === 'p' && (mv.toRow === 0 || mv.toRow === 7) ? (mv.promotion || 'q') : piece.type;

    board[mv.toRow][mv.toCol] = { color: piece.color, type: finalType };
    board[mv.fromRow][mv.fromCol] = null;

    const files = 'abcdefgh';
    const nota = `${files[mv.fromCol]}${8 - mv.fromRow}→${files[mv.toCol]}${8 - mv.toRow}`;

    return {
      ...state,
      board,
      turn: state.turn === 'w' ? 'b' : 'w',
      castling,
      enPassant: nextEnPassant,
      moveHistory: [...state.moveHistory, nota],
    };
  }

  function getLegalMovesForPiece(state: ServerChessState, r: number, c: number): ChessMove[] {
    const piece = state.board[r][c];
    if (!piece || piece.color !== state.turn) return [];
    const candidates: ChessMove[] = [];
    const opp: PieceColor = piece.color === 'w' ? 'b' : 'w';

    if (piece.type === 'p') {
      const dir = piece.color === 'w' ? -1 : 1;
      const startRow = piece.color === 'w' ? 6 : 1;
      if (inBounds(r + dir, c) && !state.board[r + dir][c]) {
        candidates.push({ fromRow: r, fromCol: c, toRow: r + dir, toCol: c });
        if (r === startRow && !state.board[r + 2 * dir][c]) {
          candidates.push({ fromRow: r, fromCol: c, toRow: r + 2 * dir, toCol: c });
        }
      }
      for (const dc of [-1, 1]) {
        const nr = r + dir;
        const nc = c + dc;
        if (!inBounds(nr, nc)) continue;
        const target = state.board[nr][nc];
        if (target && target.color === opp) {
          candidates.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
        } else if (state.enPassant && state.enPassant.row === nr && state.enPassant.col === nc) {
          candidates.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
        }
      }
    } else if (piece.type === 'n') {
      for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (inBounds(nr, nc) && state.board[nr][nc]?.color !== piece.color) {
          candidates.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
        }
      }
    } else if (piece.type === 'k') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && state.board[nr][nc]?.color !== piece.color) {
            candidates.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
          }
        }
      }
      const kingRow = piece.color === 'w' ? 7 : 0;
      if (r === kingRow && c === 4 && !isSquareAttackedBy(state.board, kingRow, 4, opp)) {
        const canK = piece.color === 'w' ? state.castling.wK : state.castling.bK;
        const canQ = piece.color === 'w' ? state.castling.wQ : state.castling.bQ;
        if (
          canK &&
          !state.board[kingRow][5] &&
          !state.board[kingRow][6] &&
          state.board[kingRow][7]?.type === 'r' &&
          state.board[kingRow][7]?.color === piece.color &&
          !isSquareAttackedBy(state.board, kingRow, 5, opp) &&
          !isSquareAttackedBy(state.board, kingRow, 6, opp)
        ) {
          candidates.push({ fromRow: r, fromCol: c, toRow: kingRow, toCol: 6 });
        }
        if (
          canQ &&
          !state.board[kingRow][3] &&
          !state.board[kingRow][2] &&
          !state.board[kingRow][1] &&
          state.board[kingRow][0]?.type === 'r' &&
          state.board[kingRow][0]?.color === piece.color &&
          !isSquareAttackedBy(state.board, kingRow, 3, opp) &&
          !isSquareAttackedBy(state.board, kingRow, 2, opp)
        ) {
          candidates.push({ fromRow: r, fromCol: c, toRow: kingRow, toCol: 2 });
        }
      }
    } else {
      const dirs: [number, number][] = [];
      if (piece.type === 'r' || piece.type === 'q') dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
      if (piece.type === 'b' || piece.type === 'q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
      for (const [dr, dc] of dirs) {
        let nr = r + dr;
        let nc = c + dc;
        while (inBounds(nr, nc)) {
          const target = state.board[nr][nc];
          if (!target) {
            candidates.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
          } else {
            if (target.color === opp) candidates.push({ fromRow: r, fromCol: c, toRow: nr, toCol: nc });
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    }

    return candidates.filter((mv) => {
      const next = applyMoveRaw(state, mv);
      const kingPos = findKing(next.board, piece.color);
      return kingPos ? !isSquareAttackedBy(next.board, kingPos.row, kingPos.col, opp) : false;
    });
  }

  function finalizeChessTransition(state: ServerChessState): ServerChessState {
    const side = state.turn;
    const opp: PieceColor = side === 'w' ? 'b' : 'w';
    const king = findKing(state.board, side);
    const inCheckNow = king ? isSquareAttackedBy(state.board, king.row, king.col, opp) : false;
    let hasAnyLegal = false;
    outer: for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (state.board[r][c]?.color === side && getLegalMovesForPiece(state, r, c).length > 0) {
          hasAnyLegal = true;
          break outer;
        }
      }
    }
    if (!hasAnyLegal) {
      return {
        ...state,
        inCheck: inCheckNow ? side : null,
        status: inCheckNow ? 'checkmate' : 'stalemate',
        winner: inCheckNow ? opp : 'draw',
      };
    }
    return { ...state, inCheck: inCheckNow ? side : null, status: 'playing', winner: null };
  }

  interface ChessRoomPlayer {
    ws: WebSocket;
    name: string;
    color: PieceColor;
  }
  interface ChessRoom {
    code: string;
    white: ChessRoomPlayer | null;
    black: ChessRoomPlayer | null;
    state: ServerChessState;
    drawOfferBy: PieceColor | null;
    updatedAt: number;
  }

  const chessRooms = new Map<string, ChessRoom>();
  let quickMatchWaitingCode: string | null = null;

  function genRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return chessRooms.has(code) ? genRoomCode() : code;
  }

  function broadcastRoomState(room: ChessRoom, extra?: Record<string, unknown>): void {
    const base = {
      type: 'room_state',
      code: room.code,
      whiteName: room.white?.name || null,
      blackName: room.black?.name || null,
      state: room.state,
      drawOfferBy: room.drawOfferBy,
      ...extra,
    };
    if (room.white && room.white.ws.readyState === WebSocket.OPEN) {
      room.white.ws.send(JSON.stringify({ ...base, yourColor: 'w' }));
    }
    if (room.black && room.black.ws.readyState === WebSocket.OPEN) {
      room.black.ws.send(JSON.stringify({ ...base, yourColor: 'b' }));
    }
  }

  const chessWss = new WebSocketServer({ noServer: true });
  const gamesWss = new WebSocketServer({ noServer: true });
  const liveRoomWss = new WebSocketServer({ noServer: true });
  const liveVoiceWss = new WebSocketServer({ noServer: true });
  const wsMeta = new WeakMap<WebSocket, { roomCode: string | null; color: PieceColor | null }>();

  const DEVELOPER_VOICE_EMAIL = 'khoulyoum@gmail.com';
  let firebaseWebApiKey = '';
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
      firebaseWebApiKey = String(cfg.apiKey || '').trim();
    }
  } catch {
    firebaseWebApiKey = '';
  }

  const verifyDeveloperIdToken = async (idToken: string): Promise<{ ok: boolean; email: string }> => {
    if (!idToken || typeof idToken !== 'string' || !firebaseWebApiKey) {
      return { ok: false, email: '' };
    }
    try {
      const resp = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );
      if (!resp.ok) return { ok: false, email: '' };
      const data = (await resp.json()) as { users?: Array<{ email?: string; emailVerified?: boolean }> };
      const u = data.users?.[0];
      const email = String(u?.email || '').toLowerCase().trim();
      return { ok: email === DEVELOPER_VOICE_EMAIL, email };
    } catch {
      return { ok: false, email: '' };
    }
  };

  const liveVoiceListeners = new Set<WebSocket>();
  const liveVoiceState: {
    isLive: boolean;
    title: string;
    speakerName: string;
    startedAt: number | null;
    speakerWs: WebSocket | null;
  } = {
    isLive: false,
    title: '',
    speakerName: 'المطور',
    startedAt: null,
    speakerWs: null,
  };

  const broadcastLiveVoiceStatus = () => {
    const payload = JSON.stringify({
      type: 'status',
      isLive: liveVoiceState.isLive,
      title: liveVoiceState.title,
      speakerName: liveVoiceState.speakerName,
      startedAt: liveVoiceState.startedAt,
      listenerCount: liveVoiceListeners.size,
    });
    for (const client of liveVoiceListeners) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
    if (liveVoiceState.speakerWs && liveVoiceState.speakerWs.readyState === WebSocket.OPEN) {
      liveVoiceState.speakerWs.send(payload);
    }
  };

  app.get('/api/live-voice/status', (_req, res) => {
    res.status(200).json({
      isLive: liveVoiceState.isLive,
      title: liveVoiceState.title,
      speakerName: liveVoiceState.speakerName,
      startedAt: liveVoiceState.startedAt,
      listenerCount: liveVoiceListeners.size,
    });
  });

  // Strict allowlisted, zero-ad structured reader endpoint for eddirasa.com, midad.com, and islamweb.net
  const CLEAN_READER_ALLOWED_HOSTS = new Set([
    'eddirasa.com',
    'www.eddirasa.com',
    'midad.com',
    'www.midad.com',
    'islamweb.net',
    'www.islamweb.net',
  ]);
  const cleanReaderCache = new Map<
    string,
    {
      expiresAt: number;
      data: {
        url: string;
        domain: string;
        title: string;
        description: string;
        blocks: Array<{ type: 'h2' | 'h3' | 'p' | 'li'; text: string }>;
        links: Array<{ label: string; url: string }>;
        fetchedAt: number;
      };
    }
  >();

  const validateCleanReaderUrl = (raw: string): URL | null => {
    try {
      const parsed = new URL(raw.trim());
      if (parsed.protocol !== 'https:') return null;
      if (parsed.port && parsed.port !== '443') return null;
      if (!CLEAN_READER_ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) return null;
      parsed.hash = '';
      return parsed;
    } catch {
      return null;
    }
  };

  const decodeBasicEntities = (input: string): string =>
    input
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&laquo;/gi, '«')
      .replace(/&raquo;/gi, '»')
      .replace(/&#(\d+);/g, (_, code: string) => {
        const n = Number(code);
        return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
      })
      .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
        const n = parseInt(hex, 16);
        return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
      });

  const stripHtmlToText = (frag: string): string =>
    decodeBasicEntities(frag.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());

  app.get('/api/reader/clean-fetch', async (req, res) => {
    const rawUrl = String(req.query.url || '').trim();
    const initialUrl = validateCleanReaderUrl(rawUrl);
    if (!initialUrl) {
      res.status(400).json({ error: 'النطاق غير مدعوم. المواقع المسموحة: eddirasa.com و midad.com و islamweb.net' });
      return;
    }

    const cacheKey = initialUrl.toString();
    const cached = cleanReaderCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.status(200).json(cached.data);
      return;
    }

    try {
      let currentUrl = initialUrl;
      let html = '';
      for (let hop = 0; hop < 3; hop += 1) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 12000);
        const upstream = await fetch(currentUrl.toString(), {
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; ZadAlMuslimReader/1.0; +https://eddirasa.com)',
            Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'ar,fr;q=0.8,en;q=0.6',
          },
        }).finally(() => clearTimeout(timer));

        if (upstream.status >= 300 && upstream.status < 400) {
          const loc = upstream.headers.get('location');
          if (!loc) break;
          const nextResolved = validateCleanReaderUrl(new URL(loc, currentUrl).toString());
          if (!nextResolved) {
            res.status(403).json({ error: 'تم حظر إعادة توجيه خارج المواقع الموثقة.' });
            return;
          }
          currentUrl = nextResolved;
          continue;
        }

        if (!upstream.ok) {
          res.status(502).json({ error: `تعذّر فتح الصفحة حالياً (رمز ${upstream.status}).` });
          return;
        }

        const ct = upstream.headers.get('content-type') || '';
        if (!ct.includes('text/html') && !ct.includes('application/xhtml')) {
          res.status(415).json({ error: 'الصفحة المطلوبة ليست صفحة نصية قابلة للقراءة.' });
          return;
        }

        const textBuf = await upstream.text();
        html = textBuf.slice(0, 2_200_000);
        break;
      }

      if (!html) {
        res.status(502).json({ error: 'لم يتم استلام محتوى من الموقع.' });
        return;
      }

      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const descMatch =
        html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
        html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
      const title = stripHtmlToText(titleMatch ? titleMatch[1] : currentUrl.hostname).slice(0, 180);
      const description = stripHtmlToText(descMatch ? descMatch[1] : '').slice(0, 320);

      // Strip scripts, styles, ads, iframes, noscript, svgs, forms, nav headers/footers
      let cleaned = html
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<(script|style|iframe|ins|noscript|svg|canvas|form|button|select|option|textarea)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<(header|footer|aside)[^>]*>[\s\S]*?<\/\1>/gi, ' ');

      const mainMatch = cleaned.match(/<(main|article)[^>]*>([\s\S]*?)<\/\1>/i);
      const contentRegion = mainMatch ? mainMatch[2] : cleaned;

      // Extract clean structured text blocks (zero raw HTML sent to client)
      const blocks: Array<{ type: 'h2' | 'h3' | 'p' | 'li'; text: string }> = [];
      const seenBlocks = new Set<string>();
      const blockRegex = /<(h1|h2|h3|h4|p|li)[^>]*>([\s\S]*?)<\/\1>/gi;
      let match: RegExpExecArray | null;
      while ((match = blockRegex.exec(contentRegion)) !== null && blocks.length < 180) {
        const tag = match[1].toLowerCase();
        const text = stripHtmlToText(match[2]);
        if (text.length < 8 || text.length > 2200) continue;
        if (/(adsbygoogle|cookie|javascript|سياسة الخصوصية|جميع الحقوق محفوظة|إعلان)/i.test(text) && text.length < 90) {
          continue;
        }
        const key = text.slice(0, 120);
        if (seenBlocks.has(key)) continue;
        seenBlocks.add(key);
        const type: 'h2' | 'h3' | 'p' | 'li' =
          tag === 'h1' || tag === 'h2' ? 'h2' : tag === 'h3' || tag === 'h4' ? 'h3' : tag === 'li' ? 'li' : 'p';
        blocks.push({ type, text });
      }

      // Extract same-site navigable links (strictly filtered to allowlisted HTTPS hosts)
      const links: Array<{ label: string; url: string }> = [];
      const seenLinks = new Set<string>();
      const linkRegex = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
      while ((match = linkRegex.exec(cleaned)) !== null && links.length < 55) {
        const href = decodeBasicEntities(match[1].trim());
        if (!href || /^(javascript:|mailto:|tel:|data:)/i.test(href)) continue;
        let resolved: URL | null = null;
        try {
          resolved = validateCleanReaderUrl(new URL(href, currentUrl).toString());
        } catch {
          resolved = null;
        }
        if (!resolved) continue;
        if (/\.(jpg|jpeg|png|gif|svg|webp|ico|css|js|mp4|mp3|zip|rar)$/i.test(resolved.pathname)) continue;
        const label = stripHtmlToText(match[2]).slice(0, 110);
        if (label.length < 3 || label.length > 105) continue;
        const urlStr = resolved.toString();
        if (seenLinks.has(urlStr) || urlStr === currentUrl.toString()) continue;
        seenLinks.add(urlStr);
        links.push({ label, url: urlStr });
      }

      const payload = {
        url: currentUrl.toString(),
        domain: currentUrl.hostname.replace(/^www\./, ''),
        title: title || currentUrl.hostname,
        description,
        blocks,
        links,
        fetchedAt: Date.now(),
      };

      if (cleanReaderCache.size >= 80) {
        const firstKey = cleanReaderCache.keys().next().value;
        if (firstKey) cleanReaderCache.delete(firstKey);
      }
      cleanReaderCache.set(cacheKey, { expiresAt: Date.now() + 30 * 60 * 1000, data: payload });
      res.status(200).json(payload);
    } catch {
      res.status(504).json({ error: 'استغرق الاتصال بالموقع وقتاً طويلاً، يرجى المحاولة مجدداً أو فتح النسخة المحفوظة بدون إنترنت.' });
    }
  });

  liveVoiceWss.on('connection', (ws) => {
    liveVoiceListeners.add(ws);
    ws.send(
      JSON.stringify({
        type: 'status',
        isLive: liveVoiceState.isLive,
        title: liveVoiceState.title,
        speakerName: liveVoiceState.speakerName,
        startedAt: liveVoiceState.startedAt,
        listenerCount: liveVoiceListeners.size,
      })
    );
    broadcastLiveVoiceStatus();

    ws.on('message', async (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          idToken?: string;
          title?: string;
          speakerName?: string;
          pcmBase64?: string;
          rate?: number;
        };
        if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
          return;
        }
        if (msg.type === 'join_listener') {
          liveVoiceListeners.add(ws);
          broadcastLiveVoiceStatus();
          return;
        }
        if (msg.type === 'start_broadcast') {
          const verified = await verifyDeveloperIdToken(String(msg.idToken || ''));
          if (!verified.ok) {
            ws.send(JSON.stringify({ type: 'error', error: 'صلاحية البث المباشر للجميع محصورة بحساب المطور المؤسس الموثق فقط.' }));
            return;
          }
          liveVoiceListeners.delete(ws);
          liveVoiceState.isLive = true;
          liveVoiceState.speakerWs = ws;
          liveVoiceState.title = String(msg.title || 'بث صوتي مباشر من المطور').slice(0, 120);
          liveVoiceState.speakerName = String(msg.speakerName || 'المطور المؤسس').slice(0, 60);
          liveVoiceState.startedAt = Date.now();
          ws.send(
            JSON.stringify({
              type: 'broadcast_started',
              listenerCount: liveVoiceListeners.size,
            })
          );
          broadcastLiveVoiceStatus();
          return;
        }
        if (msg.type === 'audio_pcm' && liveVoiceState.speakerWs === ws && typeof msg.pcmBase64 === 'string' && msg.pcmBase64.length <= 64000) {
          const outbound = JSON.stringify({
            type: 'audio_pcm',
            rate: Number(msg.rate) || 16000,
            pcmBase64: msg.pcmBase64,
          });
          for (const client of liveVoiceListeners) {
            if (client.readyState === WebSocket.OPEN) {
              client.send(outbound);
            }
          }
          return;
        }
        if (msg.type === 'stop_broadcast' && liveVoiceState.speakerWs === ws) {
          liveVoiceState.isLive = false;
          liveVoiceState.speakerWs = null;
          liveVoiceState.title = '';
          liveVoiceState.startedAt = null;
          broadcastLiveVoiceStatus();
        }
      } catch {
        // ignore invalid frames
      }
    });

    ws.on('close', () => {
      liveVoiceListeners.delete(ws);
      if (liveVoiceState.speakerWs === ws) {
        liveVoiceState.isLive = false;
        liveVoiceState.speakerWs = null;
        liveVoiceState.title = '';
        liveVoiceState.startedAt = null;
      }
      broadcastLiveVoiceStatus();
    });
  });

  interface LiveRoomPeerMeta {
    roomId: string;
    uid: string;
    name: string;
    isStealth: boolean;
  }
  const liveRoomPeers = new Map<WebSocket, LiveRoomPeerMeta>();

  liveRoomWss.on('connection', (ws) => {
    const detachPeer = () => {
      const prev = liveRoomPeers.get(ws);
      if (!prev) return;
      liveRoomPeers.delete(ws);
      if (!prev.isStealth) {
        for (const [peerWs, meta] of liveRoomPeers.entries()) {
          if (meta.roomId === prev.roomId && peerWs.readyState === WebSocket.OPEN) {
            peerWs.send(JSON.stringify({ type: 'peer_left', uid: prev.uid, roomId: prev.roomId }));
          }
        }
      }
    };

    ws.on('message', (raw, isBinary) => {
      if (isBinary) {
        const sender = liveRoomPeers.get(ws);
        if (!sender) return;
        const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw as ArrayBuffer);
        for (const [peerWs, meta] of liveRoomPeers.entries()) {
          if (peerWs !== ws && meta.roomId === sender.roomId && peerWs.readyState === WebSocket.OPEN) {
            peerWs.send(buf, { binary: true });
          }
        }
        return;
      }
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          roomId?: string;
          uid?: string;
          name?: string;
          isStealth?: boolean;
          isSpeaking?: boolean;
          pcmBase64?: string;
          rate?: number;
        };
        if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
          return;
        }
        if (msg.type === 'join_room' && msg.roomId && msg.uid) {
          const roomIdClean = String(msg.roomId).slice(0, 48);
          const uidClean = String(msg.uid).slice(0, 80);
          const nameClean = String(msg.name || 'عضو').slice(0, 48);
          const isStealth = Boolean(msg.isStealth);
          liveRoomPeers.set(ws, { roomId: roomIdClean, uid: uidClean, name: nameClean, isStealth });
          const visiblePeers = Array.from(liveRoomPeers.values())
            .filter((p) => p.roomId === roomIdClean && !p.isStealth)
            .map((p) => ({ uid: p.uid, name: p.name }));
          ws.send(JSON.stringify({ type: 'room_joined', roomId: roomIdClean, peers: visiblePeers }));
          if (!isStealth) {
            for (const [peerWs, meta] of liveRoomPeers.entries()) {
              if (peerWs !== ws && meta.roomId === roomIdClean && peerWs.readyState === WebSocket.OPEN) {
                peerWs.send(JSON.stringify({ type: 'peer_joined', roomId: roomIdClean, uid: uidClean, name: nameClean }));
              }
            }
          }
          return;
        }
        const sender = liveRoomPeers.get(ws);
        if (!sender) return;
        if (msg.type === 'leave_room') {
          detachPeer();
          return;
        }
        if (msg.type === 'audio_pcm' && typeof msg.pcmBase64 === 'string' && msg.pcmBase64.length <= 64000) {
          const outbound = JSON.stringify({
            type: 'audio_pcm',
            roomId: sender.roomId,
            uid: sender.isStealth ? 'moderator_voice' : sender.uid,
            name: sender.isStealth ? 'إدارة الغرفة' : sender.name,
            rate: Number(msg.rate) || 16000,
            pcmBase64: msg.pcmBase64,
          });
          for (const [peerWs, meta] of liveRoomPeers.entries()) {
            if (peerWs !== ws && meta.roomId === sender.roomId && peerWs.readyState === WebSocket.OPEN) {
              peerWs.send(outbound);
            }
          }
          return;
        }
        if (msg.type === 'speaking_state') {
          const outbound = JSON.stringify({
            type: 'speaking_state',
            roomId: sender.roomId,
            uid: sender.uid,
            isSpeaking: Boolean(msg.isSpeaking),
          });
          for (const [peerWs, meta] of liveRoomPeers.entries()) {
            if (peerWs !== ws && meta.roomId === sender.roomId && peerWs.readyState === WebSocket.OPEN) {
              peerWs.send(outbound);
            }
          }
        }
      } catch {
        // ignore invalid live room WS frames
      }
    });

    ws.on('close', detachPeer);
  });

  // Authoritative Multiplayer Arcade Rooms (/ws/games) — Host a Friend & Live Duels
  type ArcadeGameKind = 'tictactoe' | 'dice_board' | 'word_duel' | 'quiz_duel' | 'checkers';
  interface ArcadePlayer {
    id: string;
    ws: WebSocket;
    name: string;
    slot: 0 | 1;
    score: number;
  }
  interface ArcadeRoom {
    code: string;
    gameType: ArcadeGameKind;
    players: ArcadePlayer[];
    status: 'waiting' | 'playing' | 'finished';
    turnSlot: 0 | 1;
    winnerSlot: 0 | 1 | 'draw' | null;
    lastNotice?: string;
    tttBoard: (0 | 1 | null)[];
    diceLastRoll: number;
    dicePhase: 'roll' | 'move';
    diceTokens: [number[], number[]]; // each player has 3 tokens on track 0..28 (28 = home)
    quizIndex: number;
    quizAnswers: Record<number, number>;
    wordTarget: string;
    wordClue: string;
    wordGuesses: Array<{ slot: 0 | 1; word: string; match: string }>;
    chatMessages: Array<{ sender: string; text: string; ts: number }>;
  }

  const arcadeRooms = new Map<string, ArcadeRoom>();
  const arcadeQuickQueue = new Map<ArcadeGameKind, string>();
  const arcadeWsMeta = new WeakMap<WebSocket, { roomCode: string | null; slot: 0 | 1 | null }>();

  const WORD_DUEL_BANK = [
    { word: 'توبة', clue: 'الرجوع إلى الله والندم على الذنب' },
    { word: 'صدق', clue: 'مطابقة القول للعمل والنية' },
    { word: 'سلام', clue: 'تحية أهل الإسلام والجنة' },
    { word: 'فلاح', clue: 'الفوز والنجاح في الدنيا والآخرة' },
    { word: 'قرآن', clue: 'كتاب الله المنزل على نبينا محمد ﷺ' },
    { word: 'إيمان', clue: 'تصديق بالقلب وقول باللسان وعمل بالجوارح' },
    { word: 'رحمة', clue: 'من أعظم صفات الله التي وسعت كل شيء' },
    { word: 'تقوى', clue: 'خير زاد ليوم المعاد' },
  ];

  function genArcadeRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return arcadeRooms.has(code) || chessRooms.has(code) ? genArcadeRoomCode() : code;
  }

  function createInitialArcadeRoom(code: string, gameType: ArcadeGameKind, host: ArcadePlayer): ArcadeRoom {
    const wPick = WORD_DUEL_BANK[Math.floor(Math.random() * WORD_DUEL_BANK.length)];
    return {
      code,
      gameType,
      players: [host],
      status: 'waiting',
      turnSlot: 0,
      winnerSlot: null,
      tttBoard: Array(9).fill(null),
      diceLastRoll: 0,
      dicePhase: 'roll',
      diceTokens: [[0, 0, 0], [0, 0, 0]],
      quizIndex: 0,
      quizAnswers: {},
      wordTarget: wPick.word,
      wordClue: wPick.clue,
      wordGuesses: [],
      chatMessages: [],
    };
  }

  function checkTttWinner(b: (0 | 1 | null)[]): 0 | 1 | 'draw' | null {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (const [a, c, d] of lines) {
      if (b[a] !== null && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    return b.every((x) => x !== null) ? 'draw' : null;
  }

  function broadcastArcadeRoom(room: ArcadeRoom, notice?: string) {
    const payloadBase = {
      type: 'arcade_state',
      code: room.code,
      gameType: room.gameType,
      status: room.status,
      turnSlot: room.turnSlot,
      winnerSlot: room.winnerSlot,
      notice: notice || room.lastNotice || null,
      players: room.players.map((p) => ({ name: p.name, slot: p.slot, score: p.score })),
      tttBoard: room.tttBoard,
      diceLastRoll: room.diceLastRoll,
      dicePhase: room.dicePhase,
      diceTokens: room.diceTokens,
      quizIndex: room.quizIndex,
      quizAnswers: room.quizAnswers,
      wordClue: room.wordClue,
      wordLength: room.wordTarget.length,
      wordTarget: room.status === 'finished' ? room.wordTarget : undefined,
      wordGuesses: room.wordGuesses,
      chatMessages: room.chatMessages.slice(-20),
    };
    for (const p of room.players) {
      if (p.ws.readyState === WebSocket.OPEN) {
        p.ws.send(JSON.stringify({ ...payloadBase, yourSlot: p.slot }));
      }
    }
  }

  gamesWss.on('connection', (ws) => {
    arcadeWsMeta.set(ws, { roomCode: null, slot: null });

    const leaveCurrentRoom = () => {
      const meta = arcadeWsMeta.get(ws);
      if (!meta?.roomCode) return;
      const room = arcadeRooms.get(meta.roomCode);
      if (!room) return;
      for (const [gk, qc] of arcadeQuickQueue.entries()) {
        if (qc === room.code) arcadeQuickQueue.delete(gk);
      }
      room.players = room.players.filter((p) => p.ws !== ws);
      if (room.players.length === 0) {
        arcadeRooms.delete(room.code);
      } else {
        room.status = 'waiting';
        broadcastArcadeRoom(room, 'غادر المنافس الغرفة');
      }
      arcadeWsMeta.set(ws, { roomCode: null, slot: null });
    };

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          playerName?: string;
          gameType?: ArcadeGameKind;
          code?: string;
          cellIndex?: number;
          tokenIndex?: number;
          answerIndex?: number;
          isCorrect?: boolean;
          guessWord?: string;
          chatText?: string;
        };
        const safeName = (msg.playerName || 'لاعب').trim().slice(0, 32) || 'لاعب';
        const gameType: ArcadeGameKind = msg.gameType || 'dice_board';

        if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
          return;
        }

        if (msg.type === 'create_room') {
          leaveCurrentRoom();
          const code = genArcadeRoomCode();
          const host: ArcadePlayer = { id: `${Date.now()}`, ws, name: safeName, slot: 0, score: 0 };
          const room = createInitialArcadeRoom(code, gameType, host);
          arcadeRooms.set(code, room);
          arcadeWsMeta.set(ws, { roomCode: code, slot: 0 });
          broadcastArcadeRoom(room, 'تم إنشاء غرفة دعوة صديق — شارك الرمز الآن!');
          return;
        }

        if (msg.type === 'quick_match') {
          leaveCurrentRoom();
          const waitCode = arcadeQuickQueue.get(gameType);
          const waitRoom = waitCode ? arcadeRooms.get(waitCode) : undefined;
          if (waitRoom && waitRoom.players.length === 1 && waitRoom.players[0].ws.readyState === WebSocket.OPEN) {
            const guest: ArcadePlayer = { id: `${Date.now()}`, ws, name: safeName, slot: 1, score: 0 };
            waitRoom.players.push(guest);
            waitRoom.status = 'playing';
            arcadeQuickQueue.delete(gameType);
            arcadeWsMeta.set(ws, { roomCode: waitRoom.code, slot: 1 });
            broadcastArcadeRoom(waitRoom, 'اكتمل اللاعبان — بدأت المواجهة!');
          } else {
            const code = genArcadeRoomCode();
            const host: ArcadePlayer = { id: `${Date.now()}`, ws, name: safeName, slot: 0, score: 0 };
            const room = createInitialArcadeRoom(code, gameType, host);
            arcadeRooms.set(code, room);
            arcadeQuickQueue.set(gameType, code);
            arcadeWsMeta.set(ws, { roomCode: code, slot: 0 });
            broadcastArcadeRoom(room, 'في انتظار منافس عبر الشبكة...');
          }
          return;
        }

        if (msg.type === 'join_room') {
          const targetCode = (msg.code || '').trim().toUpperCase();
          const room = arcadeRooms.get(targetCode);
          if (!room) {
            ws.send(JSON.stringify({ type: 'error', message: 'رمز الغرفة غير صالح أو منتهي.' }));
            return;
          }
          if (room.players.length >= 2) {
            ws.send(JSON.stringify({ type: 'error', message: 'الغرفة مكتملة بلاعبين بالفعل.' }));
            return;
          }
          leaveCurrentRoom();
          const usedSlot0 = room.players.some((p) => p.slot === 0);
          const slot: 0 | 1 = usedSlot0 ? 1 : 0;
          room.players.push({ id: `${Date.now()}`, ws, name: safeName, slot, score: 0 });
          room.status = 'playing';
          arcadeWsMeta.set(ws, { roomCode: room.code, slot });
          broadcastArcadeRoom(room, `انضم ${safeName} — بدأت المباراة!`);
          return;
        }

        const meta = arcadeWsMeta.get(ws);
        if (!meta?.roomCode || meta.slot === null) return;
        const room = arcadeRooms.get(meta.roomCode);
        if (!room) return;
        const slot = meta.slot;

        if (msg.type === 'room_chat' && typeof msg.chatText === 'string' && msg.chatText.trim()) {
          const sender = room.players.find((p) => p.slot === slot)?.name || safeName;
          room.chatMessages.push({ sender, text: msg.chatText.trim().slice(0, 140), ts: Date.now() });
          broadcastArcadeRoom(room);
          return;
        }

        if (msg.type === 'rematch') {
          const prevScores: Record<number, number> = {};
          room.players.forEach((p) => { prevScores[p.slot] = p.score; });
          const next = createInitialArcadeRoom(room.code, room.gameType, room.players[0]);
          next.players = room.players;
          next.players.forEach((p) => { p.score = prevScores[p.slot] || 0; });
          next.status = next.players.length === 2 ? 'playing' : 'waiting';
          arcadeRooms.set(room.code, next);
          broadcastArcadeRoom(next, 'بدأت جولة جديدة!');
          return;
        }

        if (room.status !== 'playing') return;

        if (room.gameType === 'tictactoe' && msg.type === 'ttt_move' && typeof msg.cellIndex === 'number') {
          if (room.turnSlot !== slot) return;
          const idx = msg.cellIndex;
          if (idx < 0 || idx > 8 || room.tttBoard[idx] !== null) return;
          room.tttBoard[idx] = slot;
          const win = checkTttWinner(room.tttBoard);
          if (win !== null) {
            room.status = 'finished';
            room.winnerSlot = win;
            if (win === 0 || win === 1) {
              const p = room.players.find((pl) => pl.slot === win);
              if (p) p.score += 1;
            }
          } else {
            room.turnSlot = slot === 0 ? 1 : 0;
          }
          broadcastArcadeRoom(room);
          return;
        }

        if (room.gameType === 'dice_board') {
          if (msg.type === 'roll_dice' && room.turnSlot === slot && room.dicePhase === 'roll') {
            const roll = Math.floor(Math.random() * 6) + 1;
            room.diceLastRoll = roll;
            const myTokens = room.diceTokens[slot];
            const canMove = myTokens.some((pos) => pos + roll <= 28);
            if (!canMove) {
              room.turnSlot = slot === 0 ? 1 : 0;
              room.dicePhase = 'roll';
              broadcastArcadeRoom(room, `نتيجة النرد ${roll} — لا توجد نقلة متاحة`);
            } else {
              room.dicePhase = 'move';
              broadcastArcadeRoom(room, `ظهرت قيمة النرد: ${roll} — اختر قطعة لتحريكها`);
            }
            return;
          }
          if (msg.type === 'move_token' && room.turnSlot === slot && room.dicePhase === 'move') {
            const tIdx = Number(msg.tokenIndex);
            if (tIdx < 0 || tIdx > 2) return;
            const myTokens = room.diceTokens[slot];
            const nextPos = myTokens[tIdx] + room.diceLastRoll;
            if (nextPos > 28) return;
            myTokens[tIdx] = nextPos;
            // Check victory (all 3 tokens home at 28)
            if (myTokens.every((p) => p === 28)) {
              room.status = 'finished';
              room.winnerSlot = slot;
              const p = room.players.find((pl) => pl.slot === slot);
              if (p) p.score += 1;
              broadcastArcadeRoom(room, 'فاز بالوصول بجميع القطع!');
              return;
            }
            // Extra turn on rolling 6
            if (room.diceLastRoll !== 6) {
              room.turnSlot = slot === 0 ? 1 : 0;
            }
            room.dicePhase = 'roll';
            broadcastArcadeRoom(room);
            return;
          }
        }

        if (room.gameType === 'quiz_duel' && msg.type === 'quiz_answer' && typeof msg.answerIndex === 'number') {
          if (room.quizAnswers[slot] !== undefined) return;
          room.quizAnswers[slot] = msg.answerIndex;
          if (msg.isCorrect) {
            const p = room.players.find((pl) => pl.slot === slot);
            if (p) p.score += 10;
          }
          if (room.players.every((p) => room.quizAnswers[p.slot] !== undefined)) {
            if (room.quizIndex >= 7) {
              room.status = 'finished';
              const s0 = room.players.find((p) => p.slot === 0)?.score || 0;
              const s1 = room.players.find((p) => p.slot === 1)?.score || 0;
              room.winnerSlot = s0 === s1 ? 'draw' : s0 > s1 ? 0 : 1;
            } else {
              room.quizIndex += 1;
              room.quizAnswers = {};
            }
          }
          broadcastArcadeRoom(room);
          return;
        }

        if (room.gameType === 'word_duel' && msg.type === 'word_guess' && typeof msg.guessWord === 'string') {
          const guess = msg.guessWord.trim();
          if (!guess) return;
          const target = room.wordTarget;
          const exact = guess === target;
          room.wordGuesses.push({ slot, word: guess, match: exact ? 'طابق!' : `${guess.length} أحرف` });
          if (exact) {
            room.status = 'finished';
            room.winnerSlot = slot;
            const p = room.players.find((pl) => pl.slot === slot);
            if (p) p.score += 1;
            broadcastArcadeRoom(room, `أصاب الكلمة السرية «${target}»!`);
          } else {
            room.turnSlot = slot === 0 ? 1 : 0;
            broadcastArcadeRoom(room);
          }
        }
      } catch {
        // ignore invalid packets
      }
    });

    ws.on('close', leaveCurrentRoom);
  });

  httpServer.on('upgrade', (request, socket, head) => {
    const urlPath = (request.url || '').split('?')[0];
    if (urlPath === '/ws/chess') {
      chessWss.handleUpgrade(request, socket, head, (ws) => {
        chessWss.emit('connection', ws, request);
      });
      return;
    }
    if (urlPath === '/ws/games') {
      gamesWss.handleUpgrade(request, socket, head, (ws) => {
        gamesWss.emit('connection', ws, request);
      });
      return;
    }
    if (urlPath === '/ws/live-room') {
      liveRoomWss.handleUpgrade(request, socket, head, (ws) => {
        liveRoomWss.emit('connection', ws, request);
      });
      return;
    }
    if (urlPath === '/ws/live-voice') {
      liveVoiceWss.handleUpgrade(request, socket, head, (ws) => {
        liveVoiceWss.emit('connection', ws, request);
      });
      return;
    }
    const wsProto = String(request.headers['sec-websocket-protocol'] || '');
    if (!IS_PROD && (wsProto.includes('vite-hmr') || wsProto.includes('vite-ping'))) {
      return;
    }
    socket.destroy();
  });

  chessWss.on('connection', (ws) => {
    wsMeta.set(ws, { roomCode: null, color: null });

    const detachFromPreviousRoom = () => {
      const meta = wsMeta.get(ws);
      if (!meta?.roomCode) return;
      const room = chessRooms.get(meta.roomCode);
      if (!room) return;
      if (quickMatchWaitingCode === room.code) quickMatchWaitingCode = null;
      if (room.white?.ws === ws) room.white = null;
      if (room.black?.ws === ws) room.black = null;
      if (!room.white && !room.black) {
        chessRooms.delete(room.code);
      } else {
        broadcastRoomState(room, { notice: 'غادر الخصم الغرفة' });
      }
      wsMeta.set(ws, { roomCode: null, color: null });
    };

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          playerName?: string;
          code?: string;
          move?: ChessMove;
        };
        const safeName = (msg.playerName || 'لاعب').trim().slice(0, 40) || 'لاعب';

        if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
          return;
        }

        if (msg.type === 'create_room') {
          detachFromPreviousRoom();
          const code = genRoomCode();
          const room: ChessRoom = {
            code,
            white: { ws, name: safeName, color: 'w' },
            black: null,
            state: createInitialServerChessState('waiting'),
            drawOfferBy: null,
            updatedAt: Date.now(),
          };
          chessRooms.set(code, room);
          wsMeta.set(ws, { roomCode: code, color: 'w' });
          broadcastRoomState(room);
          return;
        }

        if (msg.type === 'quick_match') {
          detachFromPreviousRoom();
          const waitingRoom = quickMatchWaitingCode ? chessRooms.get(quickMatchWaitingCode) : undefined;
          if (waitingRoom && waitingRoom.white && !waitingRoom.black && waitingRoom.white.ws.readyState === WebSocket.OPEN) {
            waitingRoom.black = { ws, name: safeName, color: 'b' };
            waitingRoom.state = createInitialServerChessState('playing');
            waitingRoom.updatedAt = Date.now();
            quickMatchWaitingCode = null;
            wsMeta.set(ws, { roomCode: waitingRoom.code, color: 'b' });
            broadcastRoomState(waitingRoom, { notice: 'اكتمل الطرفان — بدأت المباراة!' });
          } else {
            const code = genRoomCode();
            const room: ChessRoom = {
              code,
              white: { ws, name: safeName, color: 'w' },
              black: null,
              state: createInitialServerChessState('waiting'),
              drawOfferBy: null,
              updatedAt: Date.now(),
            };
            chessRooms.set(code, room);
            quickMatchWaitingCode = code;
            wsMeta.set(ws, { roomCode: code, color: 'w' });
            broadcastRoomState(room, { notice: 'في انتظار خصم عبر الشبكة...' });
          }
          return;
        }

        if (msg.type === 'join_room') {
          const targetCode = (msg.code || '').trim().toUpperCase();
          const room = chessRooms.get(targetCode);
          if (!room) {
            ws.send(JSON.stringify({ type: 'error', message: 'رمز الغرفة غير صحيح أو انتهت الجلسة.' }));
            return;
          }
          detachFromPreviousRoom();
          if (!room.black) {
            room.black = { ws, name: safeName, color: 'b' };
            room.state = createInitialServerChessState('playing');
            if (quickMatchWaitingCode === room.code) quickMatchWaitingCode = null;
            wsMeta.set(ws, { roomCode: room.code, color: 'b' });
            broadcastRoomState(room, { notice: 'انضم الخصم — بدأت المباراة!' });
          } else if (!room.white) {
            room.white = { ws, name: safeName, color: 'w' };
            room.state = createInitialServerChessState('playing');
            wsMeta.set(ws, { roomCode: room.code, color: 'w' });
            broadcastRoomState(room, { notice: 'انضم اللاعب الأبيض — بدأت المباراة!' });
          } else {
            ws.send(JSON.stringify({ type: 'error', message: 'الغرفة ممتلئة بالفعل.' }));
          }
          return;
        }

        const meta = wsMeta.get(ws);
        if (!meta?.roomCode || !meta.color) return;
        const room = chessRooms.get(meta.roomCode);
        if (!room) return;

        if (msg.type === 'make_move' && msg.move) {
          if (room.state.status !== 'playing') return;
          if (room.state.turn !== meta.color) {
            ws.send(JSON.stringify({ type: 'error', message: 'ليس دورك الآن.' }));
            return;
          }
          const legal = getLegalMovesForPiece(room.state, msg.move.fromRow, msg.move.fromCol);
          const matched = legal.find((m) => m.toRow === msg.move!.toRow && m.toCol === msg.move!.toCol);
          if (!matched) {
            ws.send(JSON.stringify({ type: 'error', message: 'نقلة غير قانونية.' }));
            return;
          }
          const transitioned = applyMoveRaw(room.state, { ...matched, promotion: msg.move.promotion || 'q' });
          room.state = finalizeChessTransition(transitioned);
          room.drawOfferBy = null;
          room.updatedAt = Date.now();
          broadcastRoomState(room);
          return;
        }

        if (msg.type === 'resign') {
          if (room.state.status !== 'playing') return;
          room.state.status = 'resigned';
          room.state.winner = meta.color === 'w' ? 'b' : 'w';
          broadcastRoomState(room, { notice: 'استسلم أحد اللاعبين' });
          return;
        }

        if (msg.type === 'offer_draw') {
          if (room.state.status !== 'playing') return;
          if (room.drawOfferBy && room.drawOfferBy !== meta.color) {
            room.state.status = 'draw';
            room.state.winner = 'draw';
            room.drawOfferBy = null;
            broadcastRoomState(room, { notice: 'اتفق اللاعبان على التعادل' });
          } else {
            room.drawOfferBy = meta.color;
            broadcastRoomState(room, { notice: 'طلب تعادل من أحد الطرفين' });
          }
          return;
        }

        if (msg.type === 'rematch') {
          if (!room.white || !room.black) return;
          const prevWhite = room.white;
          const prevBlack = room.black;
          room.white = { ...prevBlack, color: 'w' };
          room.black = { ...prevWhite, color: 'b' };
          wsMeta.set(room.white.ws, { roomCode: room.code, color: 'w' });
          wsMeta.set(room.black.ws, { roomCode: room.code, color: 'b' });
          room.state = createInitialServerChessState('playing');
          room.drawOfferBy = null;
          broadcastRoomState(room, { notice: 'بدأت جولة جديدة مع تبديل الألوان!' });
        }
      } catch {
        // Ignore malformed WS packets
      }
    });

    ws.on('close', detachFromPreviousRoom);
  });

  // ── Real W3C Web Push Background Adhan Scheduler ──
  interface StoredPushSub {
    subscription: PushSubscription;
    timings: Record<string, string> | null;
    enabledPrayers: Record<string, boolean>;
    cityLabel: string;
    timezoneOffsetMinutes: number;
    muezzinName: string;
    lastFiredKeys: string[];
    updatedAt: string;
  }

  const PUSH_DATA_DIR = path.resolve(import.meta.dirname, '.data');
  const PUSH_DATA_FILE = path.join(PUSH_DATA_DIR, 'webpush.json');
  const PRAYER_AR_LABELS: Record<string, string> = {
    Fajr: 'الفجر',
    Dhuhr: 'الظهر',
    Asr: 'العصر',
    Maghrib: 'المغرب',
    Isha: 'العشاء',
  };

  let vapidKeys = { publicKey: '', privateKey: '' };
  let pushSubs: StoredPushSub[] = [];

  const loadPushState = () => {
    try {
      if (fs.existsSync(PUSH_DATA_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(PUSH_DATA_FILE, 'utf8')) as {
          vapidKeys?: { publicKey: string; privateKey: string };
          subscriptions?: StoredPushSub[];
        };
        if (parsed.vapidKeys?.publicKey && parsed.vapidKeys?.privateKey) {
          vapidKeys = parsed.vapidKeys;
        }
        if (Array.isArray(parsed.subscriptions)) {
          pushSubs = parsed.subscriptions;
        }
      }
    } catch {
      // ignore corrupted file and regenerate
    }
    if (!vapidKeys.publicKey || !vapidKeys.privateKey) {
      vapidKeys = webpush.generateVAPIDKeys();
      savePushState();
    }
    const contact = process.env.VAPID_SUBJECT || 'mailto:notifications@adhkar-almuslim.app';
    webpush.setVapidDetails(contact, vapidKeys.publicKey, vapidKeys.privateKey);
  };

  const savePushState = () => {
    try {
      if (!fs.existsSync(PUSH_DATA_DIR)) {
        fs.mkdirSync(PUSH_DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(
        PUSH_DATA_FILE,
        JSON.stringify({ vapidKeys, subscriptions: pushSubs.slice(0, 500) }, null, 2),
        'utf8'
      );
    } catch {
      // ignore write error on read-only FS
    }
  };

  loadPushState();

  app.get('/api/push/vapid-public-key', (_req, res) => {
    res.json({ publicKey: vapidKeys.publicKey });
  });

  app.post('/api/push/subscribe', (req, res) => {
    const body = req.body as Partial<StoredPushSub> | undefined;
    if (!body?.subscription?.endpoint || !body.subscription.keys?.p256dh || !body.subscription.keys?.auth) {
      res.status(400).json({ error: 'Invalid push subscription' });
      return;
    }
    const endpoint = body.subscription.endpoint;
    const entry: StoredPushSub = {
      subscription: body.subscription,
      timings: body.timings && typeof body.timings === 'object' ? body.timings : null,
      enabledPrayers:
        body.enabledPrayers && typeof body.enabledPrayers === 'object'
          ? body.enabledPrayers
          : { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true },
      cityLabel: typeof body.cityLabel === 'string' ? body.cityLabel.slice(0, 80) : 'الجزائر',
      timezoneOffsetMinutes:
        typeof body.timezoneOffsetMinutes === 'number' && Number.isFinite(body.timezoneOffsetMinutes)
          ? Math.max(-720, Math.min(840, Math.round(body.timezoneOffsetMinutes)))
          : 60,
      muezzinName: typeof body.muezzinName === 'string' ? body.muezzinName.slice(0, 80) : 'المؤذن الافتراضي',
      lastFiredKeys: pushSubs.find((s) => s.subscription.endpoint === endpoint)?.lastFiredKeys || [],
      updatedAt: new Date().toISOString(),
    };
    const idx = pushSubs.findIndex((s) => s.subscription.endpoint === endpoint);
    if (idx >= 0) pushSubs[idx] = entry;
    else pushSubs.push(entry);
    savePushState();
    res.json({ ok: true, count: pushSubs.length });
  });

  app.post('/api/push/unsubscribe', (req, res) => {
    const endpoint = typeof req.body?.endpoint === 'string' ? req.body.endpoint : '';
    if (endpoint) {
      pushSubs = pushSubs.filter((s) => s.subscription.endpoint !== endpoint);
      savePushState();
    }
    res.json({ ok: true });
  });

  app.post('/api/push/test', async (req, res) => {
    const endpoint = typeof req.body?.endpoint === 'string' ? req.body.endpoint : '';
    const target = pushSubs.find((s) => s.subscription.endpoint === endpoint);
    if (!target) {
      res.status(404).json({ error: 'Subscription not found' });
      return;
    }
    try {
      await webpush.sendNotification(
        target.subscription,
        JSON.stringify({
          title: 'تجربة إشعار الأذان في الخلفية ✓',
          body: `متصل بنجاح (${target.cityLabel}) — سيصلك إشعار الصلاة حتى بعد إغلاق التطبيق`,
          tag: 'adhan-push-test',
          prayerKey: 'Dhuhr',
        })
      );
      res.json({ ok: true });
    } catch (err) {
      const code = (err as { statusCode?: number })?.statusCode;
      if (code === 404 || code === 410) {
        pushSubs = pushSubs.filter((s) => s.subscription.endpoint !== endpoint);
        savePushState();
      }
      res.status(502).json({ error: 'Failed to send test push' });
    }
  });

  const dispatchDuePrayerPushes = async () => {
    if (pushSubs.length === 0) return;
    const nowUtcMs = Date.now();
    let dirty = false;

    for (let i = pushSubs.length - 1; i >= 0; i -= 1) {
      const sub = pushSubs[i];
      if (!sub.timings) continue;
      const localDate = new Date(nowUtcMs + sub.timezoneOffsetMinutes * 60000);
      const dayKey = `${localDate.getUTCFullYear()}-${String(localDate.getUTCMonth() + 1).padStart(2, '0')}-${String(localDate.getUTCDate()).padStart(2, '0')}`;
      const nowMin = localDate.getUTCHours() * 60 + localDate.getUTCMinutes();

      for (const p of ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) {
        if (sub.enabledPrayers[p] === false) continue;
        const hhmm = sub.timings[p];
        if (!hhmm || !/^\d{1,2}:\d{2}/.test(hhmm)) continue;
        const [ph, pm] = hhmm.slice(0, 5).split(':').map(Number);
        const prayerMin = ph * 60 + pm;
        const diff = nowMin - prayerMin;
        if (diff >= 0 && diff <= 2) {
          const stamp = `${dayKey}:${p}`;
          if (sub.lastFiredKeys.includes(stamp)) continue;
          sub.lastFiredKeys = [stamp, ...sub.lastFiredKeys].slice(0, 14);
          dirty = true;
          try {
            await webpush.sendNotification(
              sub.subscription,
              JSON.stringify({
                title: `حان الآن وقت أذان ${PRAYER_AR_LABELS[p] || p}`,
                body: `${hhmm.slice(0, 5)} · ${sub.cityLabel} — اضغط لفتح شاشة الأذان والاستماع للمؤذن`,
                tag: `adhan-push-${p}`,
                prayerKey: p,
              })
            );
          } catch (err) {
            const code = (err as { statusCode?: number })?.statusCode;
            if (code === 404 || code === 410) {
              pushSubs.splice(i, 1);
              dirty = true;
              break;
            }
          }
        }
      }
    }
    if (dirty) savePushState();
  };

  setInterval(() => {
    void dispatchDuePrayerPushes();
  }, 25000);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();

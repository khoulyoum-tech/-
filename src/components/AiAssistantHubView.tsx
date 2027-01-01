import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  Code2,
  Copy,
  Check,
  ExternalLink,
  Globe,
  GraduationCap,
  Languages,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Language } from '../types';

export type AiHubModeId =
  | 'general'
  | 'translator'
  | 'tutor'
  | 'coder'
  | 'research'
  | 'culture';

interface AiModeSpec {
  id: AiHubModeId;
  titleAr: string;
  titleFr: string;
  descAr: string;
  placeholderAr: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}

const AI_MODES: AiModeSpec[] = [
  {
    id: 'general',
    titleAr: 'المساعد الشامل',
    titleFr: 'Assistant Général',
    descAr: 'أسئلة يومية، تلخيص نصوص، صياغة رسائل وتخطيط أفكار',
    placeholderAr: 'اسأل أي سؤال أو اطلب تلخيص نص أو صياغة رسالة...',
    icon: Sparkles,
    accent: '#0EA5E9',
  },
  {
    id: 'translator',
    titleAr: 'المترجم الذكي',
    titleFr: 'Traducteur IA',
    descAr: 'ترجمة احترافية بين العربية والفرنسية والإنجليزية والألمانية والإسبانية',
    placeholderAr: 'اكتب النص واللغة المطلوب الترجمة إليها...',
    icon: Languages,
    accent: '#10B981',
  },
  {
    id: 'tutor',
    titleAr: 'المعلّم والمذاكرة',
    titleFr: 'Tuteur Études',
    descAr: 'شروحات مبسطة للرياضيات والعلوم والفيزياء والباكالوريا (BEM / BAC)',
    placeholderAr: 'اكتب درساً أو مسألة علمية لشرحها خطوة بخطوة...',
    icon: GraduationCap,
    accent: '#8B5CF6',
  },
  {
    id: 'coder',
    titleAr: 'مساعد البرمجة',
    titleFr: 'Assistant Code',
    descAr: 'شرح الأكواد، إصلاح الأخطاء، وبناء أفكار تطبيقات ومواقع',
    placeholderAr: 'الصق سؤالاً برمجياً أو اطلب شرح دالة أو فكرة مشروع...',
    icon: Code2,
    accent: '#06B6D4',
  },
  {
    id: 'research',
    titleAr: 'البحوث والتلخيص',
    titleFr: 'Recherche & Résumé',
    descAr: 'تنظيم خطط البحوث، استخراج النقاط الأساسية، وكتابة المقالات',
    placeholderAr: 'اكتب موضوع بحثك لبناء خطة متكاملة ومراجع مقترحة...',
    icon: BookOpen,
    accent: '#EC4899',
  },
  {
    id: 'culture',
    titleAr: 'باحث ثقافي وتاريخي',
    titleFr: 'Culture & Histoire',
    descAr: 'ثقافة عربية وإسلامية، تاريخ الجزائر والعالم، وتراجم الأعلام',
    placeholderAr: 'اسأل عن شخصية تاريخية أو حضارة أو حدث علمي...',
    icon: Globe,
    accent: '#F59E0B',
  },
];

interface FreeAiToolLink {
  id: string;
  name: string;
  categoryAr: string;
  descAr: string;
  url: string;
}

const FREE_AI_DIRECTORY: FreeAiToolLink[] = [
  { id: 'gemini', name: 'Google Gemini', categoryAr: 'محادثة وكتابة وصور', descAr: 'الذكاء الاصطناعي من جوجل بخطة مجانية سريعة ومتعددة اللغات', url: 'https://gemini.google.com/' },
  { id: 'chatgpt', name: 'ChatGPT (OpenAI)', categoryAr: 'محادثة وبحوث', descAr: 'الأكثر شهرة لكتابة النصوص والمساعدة اليومية بخطة مجانية', url: 'https://chatgpt.com/' },
  { id: 'claude', name: 'Claude (Anthropic)', categoryAr: 'كتابة وتحليل', descAr: 'ممتاز في الصياغة الأدبية والتحليل والبرمجة', url: 'https://claude.ai/' },
  { id: 'deepseek', name: 'DeepSeek', categoryAr: 'تفكير وبرمجة', descAr: 'نموذج مفتوح ومجاني قوي جداً في الرياضيات والمنطق والبرمجة', url: 'https://chat.deepseek.com/' },
  { id: 'perplexity', name: 'Perplexity AI', categoryAr: 'بحث بالمصادر', descAr: 'محرك بحث ذكي يعطي إجابات مع روابط المصادر الحقيقية', url: 'https://www.perplexity.ai/' },
  { id: 'notebooklm', name: 'NotebookLM', categoryAr: 'مذاكرة وملخصات', descAr: 'حوّل ملفات PDF وكتبك إلى ملخصات وأسئلة وبودكاست دراسي', url: 'https://notebooklm.google.com/' },
  { id: 'copilot', name: 'Microsoft Copilot', categoryAr: 'محادثة وتوليد صور', descAr: 'مساعد مجاني للبحث وإنشاء الصور وتلخيص الصفحات', url: 'https://copilot.microsoft.com/' },
  { id: 'mistral', name: 'Mistral Le Chat', categoryAr: 'سريع وبالفرنسية والعربية', descAr: 'ذكاء اصطناعي أوروبي سريع جداً ومميز في اللغة الفرنسية', url: 'https://chat.mistral.ai/' },
  { id: 'qwen', name: 'Qwen Chat', categoryAr: 'نموذج مجاني شامل', descAr: 'مساعد ذكي متعدد المهام واللغات والبرمجة', url: 'https://chat.qwen.ai/' },
  { id: 'meta-ai', name: 'Meta AI (Llama)', categoryAr: 'نموذج مفتوح المصدر', descAr: 'ذكاء اصطناعي مجاني من ميتا سريع ومتاح للجميع', url: 'https://www.meta.ai/' },
  { id: 'grok', name: 'Grok (xAI)', categoryAr: 'محادثة وأخبار آنية', descAr: 'مساعد ذكي للمعلومات والأخبار والتحليل السريع', url: 'https://grok.com/' },
  { id: 'huggingchat', name: 'HuggingChat', categoryAr: 'نماذج مفتوحة مجانية', descAr: 'بوابة واحدة لتجربة عشرات النماذج المفتوحة المصدر مجاناً', url: 'https://huggingface.co/chat/' },
  { id: 'poe', name: 'Poe (All Models)', categoryAr: 'منصة متعددة النماذج', descAr: 'وصول موحّد لإصدارات متعددة من الذكاء الاصطناعي بخطة مجانية', url: 'https://poe.com/' },
  { id: 'kimi', name: 'Kimi AI', categoryAr: 'ملفات طويلة وتحليل', descAr: 'ممتاز لقراءة وتحليل الملفات والوثائق الطويلة مجاناً', url: 'https://kimi.ai/' },
  { id: 'cohere', name: 'Cohere Coral', categoryAr: 'بحوث ولغات متعددة', descAr: 'ذكاء اصطناعي مخصص للبحث والشرح متعدد اللغات', url: 'https://coral.cohere.com/' },
  { id: 'canva-ai', name: 'Canva Magic Studio', categoryAr: 'تصميم وعروض', descAr: 'تصميم بطاقات وعروض تقديمية بمساعدة الذكاء الاصطناعي مجاناً', url: 'https://www.canva.com/' },
];

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  modeId: AiHubModeId;
  time: string;
}

export const AiAssistantHubView: React.FC<{ language: Language }> = ({ language }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'directory'>('chat');
  const [modeId, setModeId] = useState<AiHubModeId>('general');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>(() => {
    try {
      const raw = localStorage.getItem('zad_ai_hub_messages_v1');
      return raw ? (JSON.parse(raw) as ChatMsg[]) : [];
    } catch {
      return [];
    }
  });

  const activeMode = AI_MODES.find((m) => m.id === modeId) || AI_MODES[0];

  const saveMessages = (next: ChatMsg[]) => {
    setMessages(next);
    try {
      localStorage.setItem('zad_ai_hub_messages_v1', JSON.stringify(next.slice(-30)));
    } catch {
      // ignore storage errors
    }
  };

  const sendPrompt = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = prompt.trim();
    if (!clean || loading) return;
    setError(null);

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      modeId,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };
    const nextList = [...messages, userMsg];
    saveMessages(nextList);
    setPrompt('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/hub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: modeId, prompt: clean, language }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(
          data.error ||
            'تعذر الوصول لمساعد الذكاء الاصطناعي حالياً. يمكنك استخدام دليل المنصات المجانية بالأسفل أو المحاولة مجدداً.'
        );
        return;
      }
      const aiMsg: ChatMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        modeId,
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      };
      saveMessages([...nextList, aiMsg]);
    } catch {
      setError('لا يوجد اتصال بالخادم حالياً. تأكد من الإنترنت أو جرّب المنصات المجانية في التبويب الثاني.');
    } finally {
      setLoading(false);
    }
  };

  const copyText = (id: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <section dir={language === 'ar' ? 'rtl' : 'ltr'} className="space-y-5 pb-8">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-5 sm:p-6 text-white space-y-4"
        style={{
          background: 'linear-gradient(135deg, #0F172A 0%, #1E3A5F 48%, #0F766E 100%)',
          boxShadow: '0 16px 38px rgba(15, 23, 42, 0.34)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
              <Bot className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h2 className="font-arabic-ornate text-2xl sm:text-3xl font-bold text-amber-200">
                بوابة الذكاء الاصطناعي الشاملة
              </h2>
              <p className="text-xs text-white/85">
                6 مساعدات ذكية مدمجة فقط (الأدوات الأدبية والشعر مستقلة) + دليل 16 منصة ذكاء اصطناعي مجانية
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 bg-black/25 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: activeTab === 'chat' ? '#FBBF24' : 'transparent',
                color: activeTab === 'chat' ? '#0F172A' : '#FFFFFF',
              }}
            >
              المساعد الذكي المدمج
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('directory')}
              className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: activeTab === 'directory' ? '#FBBF24' : 'transparent',
                color: activeTab === 'directory' ? '#0F172A' : '#FFFFFF',
              }}
            >
              دليل المنصات المجانية ({FREE_AI_DIRECTORY.length})
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'chat' && (
        <div className="space-y-4">
          {/* Mode Picker */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {AI_MODES.map((m) => {
              const Icon = m.icon;
              const active = m.id === modeId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeId(m.id)}
                  className="p-2.5 rounded-2xl text-center space-y-1 transition-all cursor-pointer border"
                  style={{
                    backgroundColor: active ? `${m.accent}20` : 'var(--bg-surface)',
                    borderColor: active ? m.accent : 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div
                    className="w-8 h-8 mx-auto rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: m.accent }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-extrabold leading-tight">
                    {language === 'fr' ? m.titleFr : m.titleAr}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Chat Container */}
          <div
            className="rounded-3xl p-4 sm:p-5 space-y-4 border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <div>
                <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  {activeMode.titleAr}
                </div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {activeMode.descAr}
                </div>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => saveMessages([])}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-rose-500 flex items-center gap-1 cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-surface-alt)' }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>مسح</span>
                </button>
              )}
            </div>

            <div className="max-h-[420px] overflow-y-auto space-y-3 pe-1">
              {messages.length === 0 ? (
                <div
                  className="rounded-2xl p-6 text-center text-xs leading-relaxed"
                  style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--text-secondary)' }}
                >
                  اختر نوع المساعد الذكي أعلاه ثم اكتب سؤالك بالأسفل لتصلك الإجابة فوراً (مثل: إكمال بيت شعري، ترجمة فقرة، شرح درس باكالوريا، كتابة رسالة أو كود برمجي).
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-2xl p-3.5 space-y-1.5 text-sm leading-relaxed ${
                      msg.role === 'user' ? 'ms-6 sm:ms-12' : 'me-2 sm:me-8'
                    }`}
                    style={{
                      backgroundColor:
                        msg.role === 'user' ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
                      <span>{msg.role === 'user' ? 'أنت' : 'المساعد الذكي'} · {msg.time}</span>
                      {msg.role === 'assistant' && (
                        <button
                          type="button"
                          onClick={() => copyText(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === msg.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === msg.id ? 'تم النسخ' : 'نسخ'}</span>
                        </button>
                      )}
                    </div>
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  </div>
                ))
              )}
              {loading && (
                <div className="text-xs font-bold px-4 py-2 rounded-xl inline-flex items-center gap-2" style={{ backgroundColor: 'var(--bg-surface-alt)', color: 'var(--accent-primary)' }}>
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>جارٍ إعداد الإجابة الذكية...</span>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-xl p-3 text-xs font-bold bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-200">
                {error}
              </div>
            )}

            <form onSubmit={(e) => void sendPrompt(e)} className="flex flex-col sm:flex-row gap-2">
              <textarea
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={activeMode.placeholderAr}
                className="flex-1 p-3 rounded-2xl text-sm outline-none resize-none border"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              />
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="min-h-[48px] px-5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <Send className="w-4 h-4" />
                <span>إرسال</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'directory' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {FREE_AI_DIRECTORY.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl p-4 flex flex-col justify-between gap-3 border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="space-y-1">
                <div className="text-[11px] font-bold" style={{ color: 'var(--accent-primary)' }}>
                  {item.categoryAr}
                </div>
                <h3 className="font-extrabold text-base" style={{ color: 'var(--text-primary)' }}>
                  {item.name}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.descAr}
                </p>
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center justify-between gap-2"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                }}
              >
                <span>فتح المنصة الرسمية المجانية</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

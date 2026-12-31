import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileAudio,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Sliders,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { Language } from '../types';
import { formatDigits } from '../data/adhkar';

interface FileConvertersSuiteViewProps {
  language: Language;
}

type ConverterTab = 'documents' | 'images' | 'audio';
type DocFormat = 'txt' | 'md' | 'html' | 'doc' | 'rtf' | 'csv' | 'json' | 'xml' | 'pdf';
type ImgFormat = 'png' | 'jpeg' | 'webp' | 'bmp' | 'ico' | 'svg' | 'pdf';
type ImgFilter = 'none' | 'grayscale' | 'sepia' | 'bright' | 'contrast';
type AudioFormat = 'wav' | 'webm' | 'ogg' | 'mp4';

const DOC_FORMATS: { id: DocFormat; label: string; ext: string; mime: string }[] = [
  { id: 'pdf', label: 'PDF مستند', ext: 'pdf', mime: 'application/pdf' },
  { id: 'doc', label: 'DOC (وورد)', ext: 'doc', mime: 'application/msword;charset=utf-8' },
  { id: 'txt', label: 'TXT نصي', ext: 'txt', mime: 'text/plain;charset=utf-8' },
  { id: 'html', label: 'HTML ويب', ext: 'html', mime: 'text/html;charset=utf-8' },
  { id: 'md', label: 'Markdown', ext: 'md', mime: 'text/markdown;charset=utf-8' },
  { id: 'rtf', label: 'RTF منسق', ext: 'rtf', mime: 'application/rtf;charset=utf-8' },
  { id: 'csv', label: 'CSV جدول', ext: 'csv', mime: 'text/csv;charset=utf-8' },
  { id: 'json', label: 'JSON بيانات', ext: 'json', mime: 'application/json;charset=utf-8' },
  { id: 'xml', label: 'XML معياري', ext: 'xml', mime: 'application/xml;charset=utf-8' },
];

const IMG_FORMATS: { id: ImgFormat; label: string; ext: string }[] = [
  { id: 'png', label: 'PNG شفاف', ext: 'png' },
  { id: 'jpeg', label: 'JPG / JPEG', ext: 'jpg' },
  { id: 'webp', label: 'WEBP خفيف', ext: 'webp' },
  { id: 'bmp', label: 'BMP عالي الدقة', ext: 'bmp' },
  { id: 'ico', label: 'ICO أيقونة', ext: 'ico' },
  { id: 'svg', label: 'SVG متجهي', ext: 'svg' },
  { id: 'pdf', label: 'PDF صورة', ext: 'pdf' },
];

const AUDIO_FORMATS: { id: AudioFormat; label: string; ext: string; mimeCandidates: string[] }[] = [
  { id: 'wav', label: 'WAV غير مضغوط (PCM)', ext: 'wav', mimeCandidates: ['audio/wav'] },
  {
    id: 'webm',
    label: 'WEBM / OPUS عالي الضغط',
    ext: 'webm',
    mimeCandidates: ['audio/webm;codecs=opus', 'audio/webm'],
  },
  {
    id: 'ogg',
    label: 'OGG / OPUS مفتوح',
    ext: 'ogg',
    mimeCandidates: ['audio/ogg;codecs=opus', 'audio/ogg'],
  },
  {
    id: 'mp4',
    label: 'M4A / AAC للهواتف',
    ext: 'm4a',
    mimeCandidates: ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4'],
  },
];

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripMarkupToPlainText(raw: string, ext: string): string {
  const lower = ext.toLowerCase();
  if (lower === 'html' || lower === 'htm' || lower === 'xml' || lower === 'svg') {
    const tmp = document.createElement('div');
    tmp.innerHTML = raw
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr)>/gi, '\n');
    return (tmp.textContent || tmp.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
  }
  if (lower === 'rtf') {
    return raw
      .replace(/\\par[d]?/g, '\n')
      .replace(/\\u(-?\d+)\??/g, (_m, n) => {
        const code = parseInt(n, 10);
        return String.fromCharCode(code < 0 ? 65536 + code : code);
      })
      .replace(/\{\\[^{}]*\}/g, '')
      .replace(/\\[a-z]+-?\d* ?/gi, '')
      .replace(/[{}]/g, '')
      .trim();
  }
  if (lower === 'json') {
    try {
      const obj = JSON.parse(raw);
      if (typeof obj?.content === 'string') return obj.content;
      if (Array.isArray(obj?.lines)) return obj.lines.join('\n');
      return JSON.stringify(obj, null, 2);
    } catch {
      return raw;
    }
  }
  return raw;
}

function encodeUnicodeRtf(text: string): string {
  let out = '{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Arial;}}\\rtlpar\\qr\\fs26 ';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (ch === '\n') {
      out += '\\par\n';
    } else if (ch === '\\' || ch === '{' || ch === '}') {
      out += `\\${ch}`;
    } else if (code < 128) {
      out += ch;
    } else {
      const signed = code > 32767 ? code - 65536 : code;
      out += `\\u${signed}?`;
    }
  }
  out += '}';
  return out;
}

/**
 * Generates a valid standalone PDF binary from one or more JPEG canvas page data URLs.
 */
function buildPdfFromJpegPages(pages: { jpegBytes: Uint8Array; width: number; height: number }[]): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let byteLength = 0;
  const offsets: number[] = [];

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    byteLength += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    byteLength += b.length;
  };

  pushStr('%PDF-1.4\n');

  // 1: Catalog, 2: Pages
  // For each page i (0..N-1):
  //   pageObjId = 3 + i * 3
  //   contentObjId = 4 + i * 3
  //   imgObjId = 5 + i * 3
  const pageIds = pages.map((_, i) => 3 + i * 3);

  offsets[1] = byteLength;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = byteLength;
  pushStr(`2 0 obj\n<< /Type /Pages /Count ${pages.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] >>\nendobj\n`);

  pages.forEach((p, idx) => {
    const pageObjId = 3 + idx * 3;
    const contentObjId = 4 + idx * 3;
    const imgObjId = 5 + idx * 3;
    // Scale page width to standard 595 pt (A4 width) preserving aspect ratio
    const ptW = 595;
    const ptH = Math.round((p.height / p.width) * ptW);
    const streamCmd = `q\n${ptW} 0 0 ${ptH} 0 0 cm\n/Im0 Do\nQ\n`;

    offsets[pageObjId] = byteLength;
    pushStr(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im0 ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );

    offsets[contentObjId] = byteLength;
    pushStr(`${contentObjId} 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`);

    offsets[imgObjId] = byteLength;
    pushStr(
      `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.length} >>\nstream\n`
    );
    pushBytes(p.jpegBytes);
    pushStr('\nendstream\nendobj\n');
  });

  const totalObjs = 3 + pages.length * 3;
  const xrefPos = byteLength;
  pushStr(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
  for (let i = 1; i < totalObjs; i++) {
    pushStr(`${String(offsets[i] ?? 0).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

  const merged = new Uint8Array(byteLength);
  let pos = 0;
  for (const c of chunks) {
    merged.set(c, pos);
    pos += c.length;
  }
  return new Blob([merged], { type: 'application/pdf' });
}

async function canvasToJpegBytes(canvas: HTMLCanvasElement, quality = 0.92): Promise<Uint8Array> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  if (!blob) throw new Error('JPEG encode failed');
  const buf = await blob.arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Renders RTL Arabic or LTR text onto multi-page high-DPI canvases and returns a real binary PDF Blob.
 */
async function renderTextDocumentToPdfBlob(text: string, title: string): Promise<Blob> {
  const pageW = 1240;
  const pageH = 1754;
  const marginX = 96;
  const maxTextW = pageW - marginX * 2;
  const lineH = 46;

  const lines: string[] = [];
  const tempCanvas = document.createElement('canvas');
  const tctx = tempCanvas.getContext('2d')!;
  tctx.font = '28px "IBM Plex Sans Arabic", "Amiri", Arial, sans-serif';

  for (const rawParagraph of text.split(/\r?\n/)) {
    if (!rawParagraph.trim()) {
      lines.push('');
      continue;
    }
    const words = rawParagraph.split(' ');
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (tctx.measureText(test).width > maxTextW && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }

  const linesPerPage = Math.max(12, Math.floor((pageH - 260) / lineH));
  const pageChunks: string[][] = [];
  for (let i = 0; i < Math.max(1, lines.length); i += linesPerPage) {
    pageChunks.push(lines.slice(i, i + linesPerPage));
  }

  const pdfPages: { jpegBytes: Uint8Array; width: number; height: number }[] = [];
  for (let pIdx = 0; pIdx < pageChunks.length; pIdx++) {
    const c = document.createElement('canvas');
    c.width = pageW;
    c.height = pageH;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, pageW, pageH);

    // Top Ornamental Accent Bar
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(0, 0, pageW, 18);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 34px "IBM Plex Sans Arabic", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.direction = 'rtl';
    ctx.fillText(title || 'مستند محول', pageW - marginX, 88);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(marginX, 114);
    ctx.lineTo(pageW - marginX, 114);
    ctx.stroke();

    ctx.fillStyle = '#1E293B';
    ctx.font = '28px "IBM Plex Sans Arabic", "Amiri", Arial, sans-serif';
    let y = 175;
    for (const ln of pageChunks[pIdx]) {
      const hasArabic = /[\u0600-\u06FF]/.test(ln);
      ctx.direction = hasArabic ? 'rtl' : 'ltr';
      ctx.textAlign = hasArabic ? 'right' : 'left';
      ctx.fillText(ln, hasArabic ? pageW - marginX : marginX, y);
      y += lineH;
    }

    ctx.fillStyle = '#64748B';
    ctx.font = '20px Arial, sans-serif';
    ctx.direction = 'ltr';
    ctx.textAlign = 'center';
    ctx.fillText(`${pIdx + 1} / ${pageChunks.length}`, pageW / 2, pageH - 42);

    const jpegBytes = await canvasToJpegBytes(c, 0.9);
    pdfPages.push({ jpegBytes, width: pageW, height: pageH });
  }

  return buildPdfFromJpegPages(pdfPages);
}

/**
 * Pure 24-bit uncompressed BMP encoder from Canvas ImageData.
 */
function encodeCanvasToBmpBlob(canvas: HTMLCanvasElement): Blob {
  const ctx = canvas.getContext('2d')!;
  const { width, height } = canvas;
  const imgData = ctx.getImageData(0, 0, width, height).data;
  const rowSize = Math.floor((24 * width + 31) / 32) * 4;
  const pixelArraySize = rowSize * height;
  const fileSize = 54 + pixelArraySize;
  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);

  view.setUint16(0, 0x424d, false); // 'BM'
  view.setUint32(2, fileSize, true);
  view.setUint32(10, 54, true); // pixel data offset
  view.setUint32(14, 40, true); // DIB header size
  view.setInt32(18, width, true);
  view.setInt32(22, height, true);
  view.setUint16(26, 1, true); // planes
  view.setUint16(28, 24, true); // bpp
  view.setUint32(34, pixelArraySize, true);

  let offset = 54;
  for (let y = height - 1; y >= 0; y--) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      view.setUint8(offset + x * 3, imgData[idx + 2]);
      view.setUint8(offset + x * 3 + 1, imgData[idx + 1]);
      view.setUint8(offset + x * 3 + 2, imgData[idx]);
    }
    offset += rowSize;
  }
  return new Blob([buffer], { type: 'image/bmp' });
}

/**
 * PNG-wrapped ICO container encoder (64x64 crisp icon).
 */
async function encodeCanvasToIcoBlob(sourceCanvas: HTMLCanvasElement): Promise<Blob> {
  const icoCanvas = document.createElement('canvas');
  icoCanvas.width = 64;
  icoCanvas.height = 64;
  const ctx = icoCanvas.getContext('2d')!;
  ctx.drawImage(sourceCanvas, 0, 0, 64, 64);

  const pngBlob = await new Promise<Blob | null>((resolve) => icoCanvas.toBlob(resolve, 'image/png'));
  if (!pngBlob) throw new Error('PNG for ICO failed');
  const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());

  const headerSize = 6 + 16;
  const out = new Uint8Array(headerSize + pngBytes.length);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 0, true); // reserved
  dv.setUint16(2, 1, true); // ICO type
  dv.setUint16(4, 1, true); // image count
  out[6] = 64; // width
  out[7] = 64; // height
  out[8] = 0;
  out[9] = 0;
  dv.setUint16(10, 1, true); // color planes
  dv.setUint16(12, 32, true); // bpp
  dv.setUint32(14, pngBytes.length, true);
  dv.setUint32(18, headerSize, true);
  out.set(pngBytes, headerSize);

  return new Blob([out], { type: 'image/x-icon' });
}

/**
 * Pure PCM 16-bit WAV encoder from decoded AudioBuffer.
 */
function encodeAudioBufferToWavBlob(buffer: AudioBuffer, normalizePeak: boolean): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const outBuf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(outBuf);

  const writeStr = (off: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let gain = 1;
  if (normalizePeak) {
    let maxAbs = 0;
    for (let ch = 0; ch < numChannels; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const v = Math.abs(data[i]);
        if (v > maxAbs) maxAbs = v;
      }
    }
    if (maxAbs > 0.001 && maxAbs < 0.98) {
      gain = 0.96 / maxAbs;
    }
  }

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i] * gain));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([outBuf], { type: 'audio/wav' });
}

export const FileConvertersSuiteView: React.FC<FileConvertersSuiteViewProps> = ({ language }) => {
  const [activeTab, setActiveTab] = useState<ConverterTab>('documents');

  // === 1. DOCUMENT CONVERTER STATE ===
  const [docFileName, setDocFileName] = useState('مستند_متنوع');
  const [docSourceExt, setDocSourceExt] = useState('txt');
  const [docText, setDocText] = useState(
    'بسم الله الرحمن الرحيم\nالحمد لله رب العالمين والصلاة والسلام على أشرف المرسلين.\nيمكنك كتابة أو رفع أي ملف نصي أو وثيقة وتحويلها فوراً إلى PDF أو Word أو HTML أو Markdown أو CSV أو JSON أو RTF.'
  );
  const [docTarget, setDocTarget] = useState<DocFormat>('pdf');
  const [docConverting, setDocConverting] = useState(false);
  const [docDownloadUrl, setDocDownloadUrl] = useState<string | null>(null);
  const [docResultName, setDocResultName] = useState<string>('');
  const [docResultSize, setDocResultSize] = useState<number>(0);

  // === 2. IMAGE CONVERTER STATE ===
  const [imgSourceUrl, setImgSourceUrl] = useState<string | null>(null);
  const [imgFileName, setImgFileName] = useState('converted_image');
  const [imgOrigDims, setImgOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [imgOrigSize, setImgOrigSize] = useState<number>(0);
  const [imgTarget, setImgTarget] = useState<ImgFormat>('png');
  const [imgQuality, setImgQuality] = useState<number>(90);
  const [imgMaxWidth, setImgMaxWidth] = useState<number>(0); // 0 = original
  const [imgFilter, setImgFilter] = useState<ImgFilter>('none');
  const [imgBgHex, setImgBgHex] = useState<string>('#FFFFFF');
  const [imgConverting, setImgConverting] = useState(false);
  const [imgOutputUrl, setImgOutputUrl] = useState<string | null>(null);
  const [imgOutputName, setImgOutputName] = useState<string>('');
  const [imgOutputSize, setImgOutputSize] = useState<number>(0);
  const [imgError, setImgError] = useState<string | null>(null);

  // === 3. AUDIO CONVERTER STATE ===
  const [audioFileName, setAudioFileName] = useState<string>('converted_audio');
  const [audioOrigSize, setAudioOrigSize] = useState<number>(0);
  const [audioOrigInfo, setAudioOrigInfo] = useState<{ duration: number; sampleRate: number; channels: number } | null>(null);
  const [audioDecodedBuf, setAudioDecodedBuf] = useState<AudioBuffer | null>(null);
  const [audioTarget, setAudioTarget] = useState<AudioFormat>('wav');
  const [audioSampleRate, setAudioSampleRate] = useState<number>(44100);
  const [audioMono, setAudioMono] = useState<boolean>(false);
  const [audioNormalize, setAudioNormalize] = useState<boolean>(true);
  const [audioConverting, setAudioConverting] = useState<boolean>(false);
  const [audioProgressPct, setAudioProgressPct] = useState<number>(0);
  const [audioOutputUrl, setAudioOutputUrl] = useState<string | null>(null);
  const [audioOutputName, setAudioOutputName] = useState<string>('');
  const [audioOutputSize, setAudioOutputSize] = useState<number>(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  const docUrlRef = useRef<string | null>(null);
  const imgSrcUrlRef = useRef<string | null>(null);
  const imgOutUrlRef = useRef<string | null>(null);
  const audioOutUrlRef = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      if (docUrlRef.current) URL.revokeObjectURL(docUrlRef.current);
      if (imgSrcUrlRef.current) URL.revokeObjectURL(imgSrcUrlRef.current);
      if (imgOutUrlRef.current) URL.revokeObjectURL(imgOutUrlRef.current);
      if (audioOutUrlRef.current) URL.revokeObjectURL(audioOutUrlRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // --- Document Handlers ---
  const handlePickDocFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dot = file.name.lastIndexOf('.');
    const base = dot > 0 ? file.name.slice(0, dot) : file.name;
    const ext = dot > 0 ? file.name.slice(dot + 1) : 'txt';
    setDocFileName(base);
    setDocSourceExt(ext);
    try {
      const text = await file.text();
      setDocText(stripMarkupToPlainText(text, ext));
    } catch {
      setDocText('');
    }
    e.target.value = '';
  };

  const handleConvertDoc = async () => {
    if (!docText.trim()) return;
    setDocConverting(true);
    try {
      const meta = DOC_FORMATS.find((f) => f.id === docTarget) || DOC_FORMATS[0];
      const baseName = docFileName.trim() || 'document';
      let blob: Blob;

      if (docTarget === 'pdf') {
        blob = await renderTextDocumentToPdfBlob(docText, baseName);
      } else if (docTarget === 'html') {
        const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${escapeHtml(baseName)}</title><style>body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;padding:24px;line-height:1.9;color:#0f172a}pre{white-space:pre-wrap;font-family:inherit}</style></head><body><h1>${escapeHtml(baseName)}</h1><pre>${escapeHtml(docText)}</pre></body></html>`;
        blob = new Blob(['\uFEFF', html], { type: meta.mime });
      } else if (docTarget === 'doc') {
        const wordHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" dir="rtl"><head><meta charset="utf-8"><title>${escapeHtml(baseName)}</title></head><body style="font-family:Arial;line-height:1.8;direction:rtl;text-align:right"><h2>${escapeHtml(baseName)}</h2>${docText
          .split(/\r?\n/)
          .map((l) => `<p>${escapeHtml(l || ' ')}</p>`)
          .join('')}</body></html>`;
        blob = new Blob(['\uFEFF', wordHtml], { type: meta.mime });
      } else if (docTarget === 'rtf') {
        blob = new Blob([encodeUnicodeRtf(docText)], { type: meta.mime });
      } else if (docTarget === 'csv') {
        const csv = docText
          .split(/\r?\n/)
          .map((line) => `"${line.replace(/"/g, '""')}"`)
          .join('\n');
        blob = new Blob(['\uFEFF', csv], { type: meta.mime });
      } else if (docTarget === 'json') {
        const payload = JSON.stringify(
          {
            title: baseName,
            sourceFormat: docSourceExt,
            convertedAt: new Date().toISOString(),
            lines: docText.split(/\r?\n/),
            content: docText,
          },
          null,
          2
        );
        blob = new Blob([payload], { type: meta.mime });
      } else if (docTarget === 'xml') {
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<document title="${escapeHtml(baseName)}">\n${docText
          .split(/\r?\n/)
          .map((line) => `  <line>${escapeHtml(line)}</line>`)
          .join('\n')}\n</document>`;
        blob = new Blob([xml], { type: meta.mime });
      } else if (docTarget === 'md') {
        const md = `# ${baseName}\n\n${docText}`;
        blob = new Blob([md], { type: meta.mime });
      } else {
        blob = new Blob(['\uFEFF', docText], { type: meta.mime });
      }

      if (docUrlRef.current) URL.revokeObjectURL(docUrlRef.current);
      const nextUrl = URL.createObjectURL(blob);
      docUrlRef.current = nextUrl;
      setDocDownloadUrl(nextUrl);
      setDocResultName(`${baseName}.${meta.ext}`);
      setDocResultSize(blob.size);
    } finally {
      setDocConverting(false);
    }
  };

  // --- Image Handlers ---
  const handlePickImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgError(null);
    const dot = file.name.lastIndexOf('.');
    setImgFileName(dot > 0 ? file.name.slice(0, dot) : file.name);
    setImgOrigSize(file.size);
    if (imgSrcUrlRef.current) URL.revokeObjectURL(imgSrcUrlRef.current);
    const url = URL.createObjectURL(file);
    imgSrcUrlRef.current = url;
    setImgSourceUrl(url);

    const img = new window.Image();
    img.onload = () => setImgOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => setImgError('تعذر قراءة هذا الملف كصورة؛ جرب صيغة PNG أو JPG أو WEBP أو SVG.');
    img.src = url;
    e.target.value = '';
  };

  const handleConvertImage = async () => {
    if (!imgSourceUrl) return;
    setImgConverting(true);
    setImgError(null);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new window.Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('load failed'));
        el.src = imgSourceUrl;
      });

      const targetW =
        imgMaxWidth > 0 && img.naturalWidth > imgMaxWidth ? imgMaxWidth : img.naturalWidth;
      const targetH = Math.max(1, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * targetW));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d')!;

      if (imgTarget === 'jpeg' || imgTarget === 'bmp' || imgTarget === 'pdf') {
        ctx.fillStyle = imgBgHex || '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      }

      if (imgFilter === 'grayscale') ctx.filter = 'grayscale(100%)';
      else if (imgFilter === 'sepia') ctx.filter = 'sepia(85%)';
      else if (imgFilter === 'bright') ctx.filter = 'brightness(118%) saturate(112%)';
      else if (imgFilter === 'contrast') ctx.filter = 'contrast(128%)';

      ctx.drawImage(img, 0, 0, targetW, targetH);

      let outBlob: Blob;
      const fmtMeta = IMG_FORMATS.find((f) => f.id === imgTarget) || IMG_FORMATS[0];
      const q = Math.max(0.1, Math.min(1, imgQuality / 100));

      if (imgTarget === 'bmp') {
        outBlob = encodeCanvasToBmpBlob(canvas);
      } else if (imgTarget === 'ico') {
        outBlob = await encodeCanvasToIcoBlob(canvas);
      } else if (imgTarget === 'svg') {
        const pngData = canvas.toDataURL('image/png');
        const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="${targetW}" height="${targetH}" viewBox="0 0 ${targetW} ${targetH}"><image href="${pngData}" width="${targetW}" height="${targetH}" /></svg>`;
        outBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      } else if (imgTarget === 'pdf') {
        const jpegBytes = await canvasToJpegBytes(canvas, q);
        outBlob = buildPdfFromJpegPages([{ jpegBytes, width: targetW, height: targetH }]);
      } else {
        const mime =
          imgTarget === 'jpeg' ? 'image/jpeg' : imgTarget === 'webp' ? 'image/webp' : 'image/png';
        const b = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, q));
        if (!b) throw new Error('Canvas export failed');
        outBlob = b;
      }

      if (imgOutUrlRef.current) URL.revokeObjectURL(imgOutUrlRef.current);
      const outUrl = URL.createObjectURL(outBlob);
      imgOutUrlRef.current = outUrl;
      setImgOutputUrl(outUrl);
      setImgOutputName(`${imgFileName || 'image'}.${fmtMeta.ext}`);
      setImgOutputSize(outBlob.size);
    } catch {
      setImgError('تعذر تحويل الصورة إلى الصيغة المطلوبة على هذا المتصفح.');
    } finally {
      setImgConverting(false);
    }
  };

  // --- Audio Handlers ---
  const handlePickAudioFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAudioError(null);
    const dot = file.name.lastIndexOf('.');
    setAudioFileName(dot > 0 ? file.name.slice(0, dot) : file.name);
    setAudioOrigSize(file.size);
    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioContext();
      }
      const arr = await file.arrayBuffer();
      const decoded = await audioCtxRef.current.decodeAudioData(arr);
      setAudioDecodedBuf(decoded);
      setAudioOrigInfo({
        duration: decoded.duration,
        sampleRate: decoded.sampleRate,
        channels: decoded.numberOfChannels,
      });
    } catch {
      setAudioError('تعذر فك ترميز هذا الملف الصوتي؛ جرب ملف MP3 أو WAV أو M4A أو OGG.');
      setAudioDecodedBuf(null);
    }
    e.target.value = '';
  };

  const handleConvertAudio = async () => {
    if (!audioDecodedBuf) return;
    setAudioConverting(true);
    setAudioProgressPct(10);
    setAudioError(null);

    try {
      const targetChannels = audioMono ? 1 : Math.min(2, audioDecodedBuf.numberOfChannels);
      const frameCount = Math.max(1, Math.ceil(audioDecodedBuf.duration * audioSampleRate));
      const offline = new OfflineAudioContext(targetChannels, frameCount, audioSampleRate);
      const srcNode = offline.createBufferSource();
      srcNode.buffer = audioDecodedBuf;
      srcNode.connect(offline.destination);
      srcNode.start(0);
      const resampled = await offline.startRendering();
      setAudioProgressPct(45);

      let outBlob: Blob;
      let ext = 'wav';

      if (audioTarget === 'wav') {
        outBlob = encodeAudioBufferToWavBlob(resampled, audioNormalize);
        ext = 'wav';
        setAudioProgressPct(100);
      } else {
        const fmt = AUDIO_FORMATS.find((f) => f.id === audioTarget) || AUDIO_FORMATS[1];
        const chosenMime =
          typeof MediaRecorder !== 'undefined'
            ? fmt.mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m))
            : undefined;

        if (!chosenMime) {
          // Safe fallback to WAV if MediaRecorder codec isn't supported on device
          outBlob = encodeAudioBufferToWavBlob(resampled, audioNormalize);
          ext = 'wav';
          setAudioError(`المتصفح لا يدعم الترميز المباشر لـ ${fmt.ext.toUpperCase()} فتم التصدير بصيغة WAV عالية الجودة.`);
          setAudioProgressPct(100);
        } else {
          ext = fmt.ext;
          const liveCtx = new AudioContext({ sampleRate: audioSampleRate });
          const dest = liveCtx.createMediaStreamDestination();
          const playNode = liveCtx.createBufferSource();
          playNode.buffer = resampled;
          playNode.connect(dest);

          const chunks: BlobPart[] = [];
          const recorder = new MediaRecorder(dest.stream, { mimeType: chosenMime });
          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunks.push(ev.data);
          };

          const progressTimer = window.setInterval(() => {
            setAudioProgressPct((p) => Math.min(95, p + 5));
          }, Math.max(150, (resampled.duration * 1000) / 10));

          outBlob = await new Promise<Blob>((resolve) => {
            recorder.onstop = () => {
              window.clearInterval(progressTimer);
              void liveCtx.close().catch(() => undefined);
              resolve(new Blob(chunks, { type: chosenMime }));
            };
            playNode.onended = () => {
              if (recorder.state !== 'inactive') recorder.stop();
            };
            recorder.start();
            playNode.start(0);
          });
          setAudioProgressPct(100);
        }
      }

      if (audioOutUrlRef.current) URL.revokeObjectURL(audioOutUrlRef.current);
      const nextUrl = URL.createObjectURL(outBlob);
      audioOutUrlRef.current = nextUrl;
      setAudioOutputUrl(nextUrl);
      setAudioOutputName(`${audioFileName || 'audio'}.${ext}`);
      setAudioOutputSize(outBlob.size);
    } catch {
      setAudioError('حدث تعذر أثناء معالجة الصوت؛ جرب التحويل إلى صيغة WAV.');
    } finally {
      setAudioConverting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div
        className="rounded-3xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        style={{
          background: 'linear-gradient(135deg, rgba(15,118,110,0.14), rgba(14,165,233,0.1))',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold" style={{ color: 'var(--accent-primary)' }}>
            <Wand2 className="w-4 h-4" />
            <span>منظومة التحويل الشاملة 3 في 1 · بدون رفع لخوادم خارجية</span>
          </div>
          <h2 className="font-arabic-serif text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {language === 'ar'
              ? 'محول الوثائق والصور والصوتيات لجميع الصيغ'
              : 'Universal Documents, Images & Audio Converter'}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
            حوّل مستنداتك وملفاتك النصية (PDF، Word، HTML، RTF، CSV، JSON)، وصورك (PNG، JPG، WEBP، BMP، ICO، SVG، PDF)، وملفاتك الصوتية (WAV، WEBM، OGG، M4A) محلياً بخصوصية كاملة.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {([
            { id: 'documents', label: 'تحويل الوثائق', icon: FileText },
            { id: 'images', label: 'تحويل الصور', icon: ImageIcon },
            { id: 'audio', label: 'تحويل الصوتيات', icon: FileAudio },
          ] as { id: ConverterTab; label: string; icon: React.ComponentType<{ className?: string }> }[]).map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="min-h-[44px] px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                }}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: UNIVERSAL DOCUMENT CONVERTER */}
      {activeTab === 'documents' && (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                محوّل الوثائق والنصوص لجميع الصيغ
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                يدعم استيراد ملفات TXT / MD / HTML / RTF / CSV / JSON / XML / DOC وتصديرها فوراً لـ 9 صيغ ومنها PDF عربي كامل.
              </p>
            </div>
            <label
              className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--accent-primary)',
              }}
            >
              <Upload className="w-4 h-4" />
              <span>رفع وثيقة من الجهاز</span>
              <input
                type="file"
                accept=".txt,.md,.html,.htm,.csv,.json,.xml,.rtf,.doc,.srt,.vtt,.svg"
                onChange={handlePickDocFile}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              <span>اسم الملف الناتج</span>
              <input
                type="text"
                value={docFileName}
                onChange={(e) => setDocFileName(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl text-sm"
                style={{
                  backgroundColor: 'var(--bg-surface-alt)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </label>

            <div className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              <span>الصيغة المستهدفة</span>
              <div className="flex flex-wrap gap-1.5">
                {DOC_FORMATS.map((fmt) => {
                  const selected = docTarget === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setDocTarget(fmt.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: selected ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: `1px solid ${selected ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {fmt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              <span>محتوى الوثيقة (يمكنك التعديل أو اللصق مباشرة)</span>
              <button
                type="button"
                onClick={() => setDocText('')}
                className="inline-flex items-center gap-1 text-[11px] text-rose-500 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح</span>
              </button>
            </div>
            <textarea
              rows={8}
              dir="auto"
              value={docText}
              onChange={(e) => setDocText(e.target.value)}
              className="w-full p-3.5 rounded-2xl text-sm leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={docConverting || !docText.trim()}
              onClick={() => void handleConvertDoc()}
              className="min-h-[46px] px-6 py-2.5 rounded-2xl text-sm font-extrabold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              {docConverting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>تحويل الوثيقة إلى {docTarget.toUpperCase()}</span>
            </button>

            {docDownloadUrl && (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{docResultName} ({formatBytes(docResultSize)})</span>
                </span>
                <button
                  type="button"
                  onClick={() => triggerDownload(docDownloadUrl, docResultName)}
                  className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--accent-gold)', border: '1px solid var(--accent-gold)' }}
                >
                  <Download className="w-4 h-4" />
                  <span>تنزيل الوثيقة المحولة</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: UNIVERSAL IMAGE CONVERTER */}
      {activeTab === 'images' && (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                محوّل الصور لجميع الصيغ مع تعديل الأبعاد والفلاتر
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                حوّل بين PNG و JPG و WEBP و BMP و ICO و SVG و PDF بدقة أصلية أو مخصصة.
              </p>
            </div>
            <label
              className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--accent-primary)',
              }}
            >
              <Upload className="w-4 h-4" />
              <span>اختيار صورة من الجهاز</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePickImageFile}
                className="hidden"
              />
            </label>
          </div>

          {imgError && (
            <div className="p-3 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-600 border border-rose-500/30">
              {imgError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>الصيغة المستهدفة</div>
                <div className="flex flex-wrap gap-1.5">
                  {IMG_FORMATS.map((fmt) => {
                    const active = imgTarget === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setImgTarget(fmt.id)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                          color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                          border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        {fmt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  <span>جودة الضغط ({formatDigits(imgQuality)}%)</span>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    value={imgQuality}
                    onChange={(e) => setImgQuality(Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </label>

                <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  <span>أقصى عرض (الأبعاد)</span>
                  <select
                    value={imgMaxWidth}
                    onChange={(e) => setImgMaxWidth(Number(e.target.value))}
                    className="w-full min-h-[38px] px-3 rounded-xl text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--bg-surface-alt)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <option value={0}>الأبعاد الأصلية</option>
                    <option value={1920}>1920 px (HD)</option>
                    <option value={1280}>1280 px</option>
                    <option value={800}>800 px (ويب)</option>
                    <option value={512}>512 px (أيقونة)</option>
                    <option value={256}>256 px (مصغرة)</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>تأثير بصري:</span>
                  {([
                    { id: 'none', label: 'أصلي' },
                    { id: 'grayscale', label: 'أبيض وأسود' },
                    { id: 'sepia', label: 'عتيق' },
                    { id: 'bright', label: 'مشرق' },
                    { id: 'contrast', label: 'تباين' },
                  ] as { id: ImgFilter; label: string }[]).map((fl) => (
                    <button
                      key={fl.id}
                      type="button"
                      onClick={() => setImgFilter(fl.id)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                      style={{
                        backgroundColor: imgFilter === fl.id ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                        color: imgFilter === fl.id ? 'var(--accent-gold)' : 'var(--text-secondary)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      {fl.label}
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                  <span>لون الخلفية للشفافية:</span>
                  <input
                    type="color"
                    value={imgBgHex}
                    onChange={(e) => setImgBgHex(e.target.value)}
                    className="w-7 h-7 rounded cursor-pointer border-0"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={!imgSourceUrl || imgConverting}
                onClick={() => void handleConvertImage()}
                className="min-h-[46px] px-6 py-2.5 rounded-2xl text-sm font-extrabold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
              >
                {imgConverting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                <span>تحويل الصورة الآن</span>
              </button>
            </div>

            <div
              className="lg:col-span-5 rounded-2xl p-4 flex flex-col justify-between gap-3"
              style={{
                backgroundColor: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                معاينة الصورة {imgOrigDims ? `(${formatDigits(imgOrigDims.w)}×${formatDigits(imgOrigDims.h)} · ${formatBytes(imgOrigSize)})` : ''}
              </div>
              <div className="min-h-[180px] rounded-xl bg-black/10 flex items-center justify-center overflow-hidden p-2">
                {imgOutputUrl && imgTarget !== 'pdf' ? (
                  <img src={imgOutputUrl} alt={imgOutputName} className="max-h-52 object-contain rounded-lg" />
                ) : imgSourceUrl ? (
                  <img src={imgSourceUrl} alt={imgFileName} className="max-h-52 object-contain rounded-lg" />
                ) : (
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    اختر صورة لعرض المعاينة وتحويلها
                  </span>
                )}
              </div>
              {imgOutputUrl && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                  <span className="text-xs font-bold text-emerald-600">
                    {imgOutputName} ({formatBytes(imgOutputSize)})
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerDownload(imgOutputUrl, imgOutputName)}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تنزيل</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: UNIVERSAL AUDIO CONVERTER */}
      {activeTab === 'audio' && (
        <div
          className="rounded-3xl p-5 sm:p-6 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                محوّل الصوتيات لجميع الصيغ مع ضبط التردد والقنوات
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                يدعم استيراد MP3 / WAV / M4A / AAC / OGG / FLAC / WEBM وتحويلها إلى WAV النقي أو WEBM/OGG/M4A.
              </p>
            </div>
            <label
              className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--accent-primary)',
              }}
            >
              <Upload className="w-4 h-4" />
              <span>اختيار ملف صوتي من الجهاز</span>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => void handlePickAudioFile(e)}
                className="hidden"
              />
            </label>
          </div>

          {audioOrigInfo && (
            <div
              className="p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs font-bold"
              style={{ backgroundColor: 'var(--bg-surface-alt)', border: '1px solid var(--border-subtle)' }}
            >
              <span>الملف الأصلي: {audioFileName}</span>
              <span>المدة: {audioOrigInfo.duration.toFixed(1)} ثانية</span>
              <span>التردد: {formatDigits(audioOrigInfo.sampleRate)} Hz</span>
              <span>القنوات: {audioOrigInfo.channels === 1 ? 'أحادي Mono' : 'ستيريو Stereo'}</span>
              <span>الحجم: {formatBytes(audioOrigSize)}</span>
            </div>
          )}

          {audioError && (
            <div className="p-3 rounded-xl text-xs font-bold bg-amber-500/10 text-amber-700 border border-amber-500/30">
              {audioError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>الصيغة الصوتية المستهدفة</div>
              <div className="flex flex-wrap gap-1.5">
                {AUDIO_FORMATS.map((fmt) => {
                  const active = audioTarget === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setAudioTarget(fmt.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface-alt)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                        border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      {fmt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span>معدل العيّنة (Sample Rate)</span>
                <select
                  value={audioSampleRate}
                  onChange={(e) => setAudioSampleRate(Number(e.target.value))}
                  className="w-full min-h-[38px] px-3 rounded-xl text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <option value={16000}>16000 Hz (تسجيل خفيف)</option>
                  <option value={22050}>22050 Hz (صوتي متوسط)</option>
                  <option value={44100}>44100 Hz (جودة CD قياسية)</option>
                  <option value={48000}>48000 Hz (جودة استوديو)</option>
                </select>
              </label>

              <div className="space-y-1.5 text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                <span>خيارات المعالجة</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAudioMono((v) => !v)}
                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: audioMono ? 'var(--accent-soft)' : 'var(--bg-surface-alt)',
                      color: audioMono ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    {audioMono ? 'أحادي Mono ✓' : 'ستيريو Stereo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAudioNormalize((v) => !v)}
                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer"
                    style={{
                      backgroundColor: audioNormalize ? 'var(--gold-soft)' : 'var(--bg-surface-alt)',
                      color: audioNormalize ? 'var(--accent-gold)' : 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    موازنة الصوت
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={!audioDecodedBuf || audioConverting}
              onClick={() => void handleConvertAudio()}
              className="min-h-[46px] px-6 py-2.5 rounded-2xl text-sm font-extrabold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
            >
              {audioConverting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>
                {audioConverting
                  ? `جارٍ التحويل (${formatDigits(audioProgressPct)}%)...`
                  : `تحويل الملف الصوتي إلى ${audioTarget.toUpperCase()}`}
              </span>
            </button>

            {audioOutputUrl && (
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <audio controls src={audioOutputUrl} className="h-10 max-w-full" />
                <button
                  type="button"
                  onClick={() => triggerDownload(audioOutputUrl, audioOutputName)}
                  className="min-h-[42px] px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-contrast)' }}
                >
                  <Download className="w-4 h-4" />
                  <span>تنزيل ({formatBytes(audioOutputSize)})</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

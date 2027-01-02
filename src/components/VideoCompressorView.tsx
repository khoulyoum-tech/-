import React, { useRef, useState } from 'react';
import {
  Download,
  FileVideo,
  FolderOpen,
  Minimize2,
  Music2,
  Sparkles,
  Trash2,
  Upload,
  Waves,
} from 'lucide-react';
import { formatDigits } from '../data/adhkar';

interface OutputItem {
  id: string;
  name: string;
  mode: string;
  sizeBytes: number;
  url: string;
  mimeType: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${formatDigits(bytes)} B`;
  if (bytes < 1024 * 1024) return `${formatDigits((bytes / 1024).toFixed(1))} KB`;
  return `${formatDigits((bytes / (1024 * 1024)).toFixed(2))} MB`;
}

export const VideoCompressorView: React.FC = () => {
  const [navTab, setNavTab] = useState<'home' | 'files'>('home');
  const [mode, setMode] = useState<'compress' | 'noise' | 'split'>('compress');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [resolution, setResolution] = useState<'original' | '720' | '480' | '360'>('480');
  const [bitrateKbps, setBitrateKbps] = useState(850);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [outputs, setOutputs] = useState<OutputItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pickFile = (file?: File | null) => {
    if (!file) return;
    setSourceFile(file);
    setProgress(0);
    setStatusMsg('');
  };

  const runCompression = async () => {
    if (!sourceFile) return;
    setProcessing(true);
    setProgress(5);
    setStatusMsg('جارٍ تجهيز محرك الضغط داخل الجهاز بدون رفع ملفاتك...');
    try {
      const url = URL.createObjectURL(sourceFile);
      const video = document.createElement('video');
      video.src = url;
      video.muted = false;
      video.playsInline = true;
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error('تعذر قراءة الفيديو'));
      });

      const targetHeight =
        resolution === 'original' ? video.videoHeight : Math.min(video.videoHeight, Number(resolution));
      const scale = video.videoHeight > 0 ? targetHeight / video.videoHeight : 1;
      const w = Math.max(2, Math.round(video.videoWidth * scale));
      const h = Math.max(2, Math.round(video.videoHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas غير متوفر');

      const canvasStream = canvas.captureStream(24);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
          ? 'video/webm'
          : '';

      if (mode === 'noise' || mode === 'split') {
        // Real Web Audio processing pipeline for noise reduction or vocal isolation/audio extraction
        const audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(video);
        const hp = audioCtx.createBiquadFilter();
        const lp = audioCtx.createBiquadFilter();
        const comp = audioCtx.createDynamicsCompressor();
        const dest = audioCtx.createMediaStreamDestination();

        if (mode === 'noise') {
          hp.type = 'highpass';
          hp.frequency.value = 110;
          lp.type = 'lowpass';
          lp.frequency.value = 8200;
          comp.threshold.value = -24;
          comp.ratio.value = 4;
          source.connect(hp).connect(lp).connect(comp).connect(dest);
        } else {
          // Vocal / speech band focus extraction
          hp.type = 'highpass';
          hp.frequency.value = 240;
          lp.type = 'lowpass';
          lp.frequency.value = 3800;
          comp.threshold.value = -18;
          comp.ratio.value = 3;
          source.connect(hp).connect(lp).connect(comp).connect(dest);
        }

        const audioRecorder = new MediaRecorder(dest.stream);
        const chunks: BlobPart[] = [];
        audioRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };
        const finished = new Promise<Blob>((resolve) => {
          audioRecorder.onstop = () => resolve(new Blob(chunks, { type: 'audio/webm' }));
        });
        audioRecorder.start();
        video.onended = () => audioRecorder.stop();
        video.ontimeupdate = () => {
          if (video.duration) setProgress(Math.min(99, Math.round((video.currentTime / video.duration) * 100)));
        };
        await video.play();
        const outBlob = await finished;
        await audioCtx.close();
        const outUrl = URL.createObjectURL(outBlob);
        setOutputs((prev) => [
          {
            id: String(Date.now()),
            name: `${mode === 'noise' ? 'denoised' : 'vocal'}_${sourceFile.name.replace(/\.[^.]+$/, '')}.webm`,
            mode: mode === 'noise' ? 'تقليل الضوضاء' : 'عزل الصوت والكلام',
            sizeBytes: outBlob.size,
            url: outUrl,
            mimeType: 'audio/webm',
          },
          ...prev,
        ]);
        setProgress(100);
        setStatusMsg('تمت معالجة الصوت بنجاح! يمكنك الاستماع أو التنزيل من «الملفات الناتجة».');
        setNavTab('files');
        return;
      }

      const recorder = new MediaRecorder(canvasStream, {
        ...(mimeType ? { mimeType } : {}),
        videoBitsPerSecond: bitrateKbps * 1000,
      });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      const done = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      });
      recorder.start();

      const drawFrame = () => {
        if (video.ended || video.paused) return;
        ctx.drawImage(video, 0, 0, w, h);
        if (video.duration) setProgress(Math.min(99, Math.round((video.currentTime / video.duration) * 100)));
        requestAnimationFrame(drawFrame);
      };
      video.onended = () => recorder.stop();
      video.muted = true;
      await video.play();
      requestAnimationFrame(drawFrame);
      const blob = await done;
      const outUrl = URL.createObjectURL(blob);
      setOutputs((prev) => [
        {
          id: String(Date.now()),
          name: `compressed_${resolution}p_${sourceFile.name.replace(/\.[^.]+$/, '')}.webm`,
          mode: `ضغط ${resolution}p (${formatDigits(bitrateKbps)} kbps)`,
          sizeBytes: blob.size,
          url: outUrl,
          mimeType: blob.type,
        },
        ...prev,
      ]);
      setProgress(100);
      const savedPct = Math.max(0, Math.round((1 - blob.size / Math.max(1, sourceFile.size)) * 100));
      setStatusMsg(`تم الضغط بنجاح! تم توفير نحو ${formatDigits(savedPct)}% من الحجم.`);
      setNavTab('files');
    } catch {
      setStatusMsg('المتصفح لا يدعم ضغط هذا الترميز مباشرة — جرب ملف MP4/WebM أصغر أو أقصر.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="rounded-3xl bg-[#2B1D14] text-white p-4 sm:p-5 space-y-5 shadow-xl min-h-[70vh] flex flex-col justify-between" dir="rtl">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-white">ضاغط الفيديو واستوديو الصوت</h2>
            <p className="text-xs text-orange-200/80">يعمل محلياً بالكامل على جهازك بدون رفع أي ملف</p>
          </div>
          <FileVideo className="w-7 h-7 text-orange-400 shrink-0" />
        </div>

        {navTab === 'home' ? (
          <>
            {/* Signature Orange Main Buttons matching reference screenshot */}
            <button
              type="button"
              onClick={() => {
                setMode('compress');
                fileInputRef.current?.click();
              }}
              className="w-full min-h-[76px] rounded-2xl bg-[#FF8A34] hover:bg-[#FF7A1A] text-[#2B1D14] font-extrabold text-lg flex items-center justify-center gap-3 shadow-lg cursor-pointer transition active:scale-[0.99]"
            >
              <Minimize2 className="w-7 h-7" />
              <span>ضاغط الفيديو (Compressor)</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setMode('noise');
                  fileInputRef.current?.click();
                }}
                className="relative min-h-[96px] rounded-2xl bg-[#FFC095] hover:bg-[#FFB27D] text-[#2B1D14] font-extrabold text-sm flex flex-col items-center justify-center gap-2 p-3 cursor-pointer"
              >
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-500 to-sky-500 text-white text-[9.5px] font-bold flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>ذكي</span>
                </span>
                <Waves className="w-7 h-7" />
                <span>تقليل الضوضاء</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('split');
                  fileInputRef.current?.click();
                }}
                className="relative min-h-[96px] rounded-2xl bg-[#FFC095] hover:bg-[#FFB27D] text-[#2B1D14] font-extrabold text-sm flex flex-col items-center justify-center gap-2 p-3 cursor-pointer"
              >
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-500 to-sky-500 text-white text-[9.5px] font-bold flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>ذكي</span>
                </span>
                <Music2 className="w-7 h-7" />
                <span>فصل الصوت والموسيقى</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="video/*,audio/*"
              className="hidden"
              onChange={(e) => pickFile(e.target.files?.[0])}
            />

            {sourceFile && (
              <div className="rounded-2xl bg-white/10 border border-orange-300/30 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-extrabold truncate">{sourceFile.name}</span>
                  <span className="text-orange-300 shrink-0 tabular-nums">{formatBytes(sourceFile.size)}</span>
                </div>

                {mode === 'compress' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-orange-200">الدقة:</span>
                      {(['original', '720', '480', '360'] as const).map((res) => (
                        <button
                          key={res}
                          type="button"
                          onClick={() => setResolution(res)}
                          className={`px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                            resolution === res ? 'bg-[#FF8A34] text-[#2B1D14]' : 'bg-white/10 text-white'
                          }`}
                        >
                          {res === 'original' ? 'الأصلية' : `${res}p`}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-orange-200">
                        معدل البت (Bitrate): {formatDigits(bitrateKbps)} kbps
                      </label>
                      <input
                        type="range"
                        min={250}
                        max={2500}
                        step={50}
                        value={bitrateKbps}
                        onChange={(e) => setBitrateKbps(Number(e.target.value))}
                        className="w-full accent-orange-400"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={processing}
                  onClick={() => void runCompression()}
                  className="w-full py-3 rounded-xl bg-[#FF8A34] text-[#2B1D14] font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {processing
                      ? `جارٍ المعالجة... ${formatDigits(progress)}%`
                      : mode === 'compress'
                        ? 'بدء ضغط الفيديو الآن'
                        : mode === 'noise'
                          ? 'تنقية الصوت من الضوضاء'
                          : 'استخراج وعزل الصوت البشري'}
                  </span>
                </button>

                {processing && (
                  <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-orange-400 transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
              </div>
            )}

            {statusMsg && (
              <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 p-3 text-xs font-bold text-emerald-100">
                {statusMsg}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3">
            {outputs.length === 0 ? (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-8 text-center text-sm text-orange-100/75">
                لا توجد ملفات ناتجة بعد — ابدأ بضغط فيديو أو تنقية صوت من الرئيسية.
              </div>
            ) : (
              outputs.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white/10 border border-white/15 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate">{item.name}</div>
                      <div className="text-[11px] text-orange-200">
                        {item.mode} · {formatBytes(item.sizeBytes)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={item.url}
                        download={item.name}
                        className="p-2 rounded-xl bg-[#FF8A34] text-[#2B1D14]"
                        title="تنزيل الملف"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setOutputs((prev) => prev.filter((o) => o.id !== item.id))}
                        className="p-2 rounded-xl bg-red-500/30 text-red-200 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {item.mimeType.startsWith('audio/') ? (
                    <audio controls src={item.url} className="w-full h-9" />
                  ) : (
                    <video controls src={item.url} className="w-full max-h-56 rounded-xl bg-black" />
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom Tab Bar matching reference screenshot */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
        <button
          type="button"
          onClick={() => setNavTab('home')}
          className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
            navTab === 'home' ? 'bg-white/15 text-white' : 'text-orange-200/70'
          }`}
        >
          <Minimize2 className="w-4 h-4" />
          <span>الرئيسية</span>
        </button>
        <button
          type="button"
          onClick={() => setNavTab('files')}
          className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
            navTab === 'files' ? 'bg-white/15 text-white' : 'text-orange-200/70'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          <span>الملفات الناتجة ({formatDigits(outputs.length)})</span>
        </button>
      </div>
    </div>
  );
};

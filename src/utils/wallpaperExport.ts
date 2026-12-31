import { AdhanWallpaperItem, Language } from '../types';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawEightPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  strokeStyle: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 2;

  for (let s = 0; s < 2; s++) {
    ctx.save();
    ctx.rotate((s * Math.PI) / 4);
    ctx.strokeRect(-radius * 0.7, -radius * 0.7, radius * 1.4, radius * 1.4);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function renderWallpaperFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  wallpaper: AdhanWallpaperItem,
  loadedImage: HTMLImageElement | null,
  progress: number, // 0..1 loop
  overlayText?: { title: string; clockText: string }
) {
  ctx.clearRect(0, 0, width, height);

  if (loadedImage) {
    // Cover-crop onto canvas with subtle gentle zoom animation
    const scaleBoost = 1 + Math.sin(progress * Math.PI * 2) * 0.025;
    const imgRatio = loadedImage.width / loadedImage.height;
    const canvasRatio = width / height;
    let drawW = width * scaleBoost;
    let drawH = height * scaleBoost;
    if (imgRatio > canvasRatio) {
      drawW = drawH * imgRatio;
    } else {
      drawH = drawW / imgRatio;
    }
    const dx = (width - drawW) / 2;
    const dy = (height - drawH) / 2;
    ctx.drawImage(loadedImage, dx, dy, drawW, drawH);

    // Subtle atmospheric scrim
    const scrim = ctx.createLinearGradient(0, 0, 0, height);
    scrim.addColorStop(0, 'rgba(6, 15, 22, 0.30)');
    scrim.addColorStop(0.55, 'rgba(6, 15, 22, 0.12)');
    scrim.addColorStop(1, 'rgba(6, 15, 22, 0.65)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, width * 0.6, height);
    grad.addColorStop(0, wallpaper.gradientColors[0]);
    grad.addColorStop(0.55, wallpaper.gradientColors[1]);
    grad.addColorStop(1, wallpaper.gradientColors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Animated sacred geometry or particles
  if (wallpaper.animationStyle === 'geometry' || !loadedImage) {
    drawEightPointStar(
      ctx,
      width / 2,
      height * 0.42,
      Math.min(width, height) * 0.28,
      progress * Math.PI * 0.5,
      'rgba(244, 206, 106, 0.34)'
    );
    drawEightPointStar(
      ctx,
      width / 2,
      height * 0.42,
      Math.min(width, height) * 0.18,
      -progress * Math.PI * 0.5,
      'rgba(255, 255, 255, 0.25)'
    );
  }

  // Animated floating golden motes or stars
  const count = wallpaper.animationStyle === 'stars' ? 42 : 24;
  for (let i = 0; i < count; i++) {
    const seedX = ((i * 197 + 53) % 100) / 100;
    const seedY = ((i * 313 + 29) % 100) / 100;
    const x = (seedX * width + Math.sin(progress * Math.PI * 2 + i) * 18 + width) % width;
    const y =
      wallpaper.animationStyle === 'stars'
        ? seedY * height * 0.65
        : ((seedY * height - progress * 90 + height) % height);
    const radius = wallpaper.animationStyle === 'stars' ? 1.5 + (i % 3) * 0.8 : 2.5 + (i % 4) * 1.2;
    const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(progress * Math.PI * 2 + i * 1.3));
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(245, 213, 118, ${alpha.toFixed(2)})`;
    ctx.fill();
  }

  if (overlayText) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.font = `700 ${Math.round(width * 0.095)}px "IBM Plex Sans Arabic", sans-serif`;
    ctx.fillText(overlayText.clockText, width / 2, height * 0.78);

    ctx.fillStyle = 'rgba(245, 213, 118, 0.92)';
    ctx.font = `600 ${Math.round(width * 0.036)}px "IBM Plex Sans Arabic", sans-serif`;
    ctx.fillText(overlayText.title, width / 2, height * 0.84);
  }
}

function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadWallpaperPng(
  wallpaper: AdhanWallpaperItem,
  language: Language,
  clockText?: string
): Promise<void> {
  const width = wallpaper.aspect === '9:16' ? 1080 : 1920;
  const height = wallpaper.aspect === '9:16' ? 1920 : 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const img = wallpaper.imageUrl ? await loadImage(wallpaper.imageUrl) : null;
  renderWallpaperFrame(
    ctx,
    width,
    height,
    wallpaper,
    img,
    0.25,
    clockText ? { title: wallpaper.title[language], clockText } : undefined
  );

  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        triggerFileDownload(blob, `${wallpaper.id}-hd.png`);
      }
      resolve();
    }, 'image/png');
  });
}

export async function downloadAnimatedWallpaperWebm(
  wallpaper: AdhanWallpaperItem,
  language: Language,
  clockText?: string,
  onProgress?: (pct: number) => void
): Promise<'webm' | 'svg'> {
  const width = wallpaper.aspect === '9:16' ? 720 : 1280;
  const height = wallpaper.aspect === '9:16' ? 1280 : 720;
  const img = wallpaper.imageUrl ? await loadImage(wallpaper.imageUrl) : null;

  const canRecord =
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    'captureStream' in HTMLCanvasElement.prototype;

  if (!canRecord) {
    // Graceful animated SVG download fallback
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${wallpaper.gradientColors[0]}"/>
      <stop offset="50%" stop-color="${wallpaper.gradientColors[1]}"/>
      <stop offset="100%" stop-color="${wallpaper.gradientColors[2]}"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <g transform="translate(${width / 2}, ${height * 0.44})" stroke="${wallpaper.accentColor}" fill="none" stroke-width="2" opacity="0.45">
    <rect x="-140" y="-140" width="280" height="280">
      <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="36s" repeatCount="indefinite"/>
    </rect>
    <rect x="-140" y="-140" width="280" height="280" transform="rotate(45)">
      <animateTransform attributeName="transform" type="rotate" from="45" to="405" dur="36s" repeatCount="indefinite"/>
    </rect>
  </g>
  <text x="${width / 2}" y="${height * 0.84}" text-anchor="middle" fill="#FFFFFF" font-size="38" font-family="sans-serif">${wallpaper.title[language]}</text>
</svg>`;
    triggerFileDownload(
      new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' }),
      `${wallpaper.id}-animated.svg`
    );
    return 'svg';
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'svg';

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 3_500_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const donePromise = new Promise<'webm'>((resolve) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      triggerFileDownload(blob, `${wallpaper.id}-animated.webm`);
      onProgress?.(100);
      resolve('webm');
    };
  });

  recorder.start();

  const totalFrames = 90; // 3s @ 30fps crisp animated loop
  for (let frame = 0; frame < totalFrames; frame++) {
    const progress = frame / totalFrames;
    renderWallpaperFrame(
      ctx,
      width,
      height,
      wallpaper,
      img,
      progress,
      clockText ? { title: wallpaper.title[language], clockText } : undefined
    );
    onProgress?.(Math.round(((frame + 1) / totalFrames) * 95));
    await new Promise((r) => window.setTimeout(r, 33));
  }

  recorder.stop();
  return donePromise;
}

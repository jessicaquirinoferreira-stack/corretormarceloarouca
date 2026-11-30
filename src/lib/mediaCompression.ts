import { upload } from '@vercel/blob/client';
import { auth } from './firebase';

export type UploadFolder =
  | 'properties/covers'
  | 'properties/gallery'
  | 'properties/floor-plans'
  | 'properties/videos'
  | 'site/hero'
  | 'site/portrait'
  | 'site/regions'
  | 'landing-pages';

export interface CompressedMediaResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  savingsPercent: number;
  width?: number;
  height?: number;
}

export interface UploadedBlobResult extends CompressedMediaResult {
  url: string;
  pathname: string;
  mediaType: 'image' | 'video';
}

export function formatBytesCompact(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

async function decodeImageDimensions(file: File): Promise<{
  width: number;
  height: number;
  drawTo: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        drawTo: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  return await new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        drawTo: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível ler a imagem selecionada.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

/**
 * Compresses images client-side using WebP with high-quality perceptual resampling.
 * Keeps sharp architectural detail while dramatically shrinking file weight.
 */
export async function compressImageFile(
  file: File,
  options?: { maxDimension?: number; maxTargetBytes?: number },
): Promise<CompressedMediaResult> {
  const maxDimension = options?.maxDimension ?? 1920;
  const maxTargetBytes = options?.maxTargetBytes ?? 460 * 1024;
  const originalBytes = file.size;

  // Skip re-encoding tiny animated GIFs unless large
  if (file.type === 'image/gif' && file.size < 600 * 1024) {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      savingsPercent: 0,
    };
  }

  const decoded = await decodeImageDimensions(file);
  try {
    const scale = Math.min(1, maxDimension / Math.max(decoded.width, decoded.height));
    const targetW = Math.max(1, Math.round(decoded.width * scale));
    const targetH = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Contexto gráfico indisponível para compressão.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    decoded.drawTo(ctx, targetW, targetH);

    let outType = 'image/webp';
    let bestBlob = await canvasToBlob(canvas, outType, 0.86);

    if (!bestBlob || (bestBlob.type !== 'image/webp' && file.type !== 'image/png')) {
      outType = 'image/jpeg';
      bestBlob = await canvasToBlob(canvas, outType, 0.86);
    }

    // Gentle adaptive step-down without crossing below visual crispness threshold (0.76)
    if (bestBlob && bestBlob.size > maxTargetBytes) {
      const q82 = await canvasToBlob(canvas, outType, 0.82);
      if (q82) bestBlob = q82;
    }
    if (bestBlob && bestBlob.size > maxTargetBytes * 1.45) {
      const q78 = await canvasToBlob(canvas, outType, 0.78);
      if (q78) bestBlob = q78;
    }

    if (!bestBlob || (bestBlob.size >= originalBytes && scale === 1)) {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        savingsPercent: 0,
        width: decoded.width,
        height: decoded.height,
      };
    }

    const ext = outType === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'imagem';
    const compressedFile = new File([bestBlob], `${baseName}.${ext}`, {
      type: outType,
      lastModified: Date.now(),
    });

    const savingsPercent = Math.max(
      0,
      Math.round(((originalBytes - compressedFile.size) / originalBytes) * 100),
    );

    return {
      file: compressedFile,
      originalBytes,
      compressedBytes: compressedFile.size,
      savingsPercent,
      width: targetW,
      height: targetH,
    };
  } finally {
    decoded.cleanup();
  }
}

/**
 * Optimizes oversized videos (> 6 MB and <= 75s) down to 1080p/720p WebM/MP4
 * using browser MediaRecorder when supported, falling back cleanly to the original
 * file when already compact or unsupported by the device browser.
 */
export async function compressVideoFile(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<CompressedMediaResult> {
  const originalBytes = file.size;

  if (originalBytes <= 6 * 1024 * 1024 || typeof MediaRecorder === 'undefined') {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      savingsPercent: 0,
    };
  }

  const supportedMime = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ].find((m) => MediaRecorder.isTypeSupported(m));

  if (!supportedMime) {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      savingsPercent: 0,
    };
  }

  const videoUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.src = videoUrl;

  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Falha ao carregar metadados do vídeo.'));
    });

    const duration = video.duration;
    // Avoid blocking UI for very long videos (> 75s): upload directly via Vercel Blob multipart
    if (!Number.isFinite(duration) || duration <= 0 || duration > 75) {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        savingsPercent: 0,
        width: video.videoWidth,
        height: video.videoHeight,
      };
    }

    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth || 1280, video.videoHeight || 720));
    const width = Math.max(2, Math.round((video.videoWidth || 1280) * scale) & ~1);
    const height = Math.max(2, Math.round((video.videoHeight || 720) * scale) & ~1);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx || typeof canvas.captureStream !== 'function') {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        savingsPercent: 0,
      };
    }

    const stream = canvas.captureStream(30);
    const videoCapture = (video as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.();
    if (videoCapture) {
      videoCapture.getAudioTracks().forEach((track) => stream.addTrack(track));
    }

    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(stream, {
      mimeType: supportedMime,
      videoBitsPerSecond: 2_200_000,
    });

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const recordedPromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: 'video/webm' }));
      };
    });

    recorder.start(250);
    await video.play();

    let rafId = 0;
    const drawFrame = () => {
      if (!video.paused && !video.ended) {
        ctx.drawImage(video, 0, 0, width, height);
        if (onProgress && duration > 0) {
          onProgress(Math.min(99, Math.round((video.currentTime / duration) * 100)));
        }
        rafId = requestAnimationFrame(drawFrame);
      }
    };
    rafId = requestAnimationFrame(drawFrame);

    await new Promise<void>((resolve) => {
      video.onended = () => resolve();
    });
    cancelAnimationFrame(rafId);
    if (recorder.state !== 'inactive') recorder.stop();

    const compressedBlob = await recordedPromise;
    if (compressedBlob.size === 0 || compressedBlob.size >= originalBytes * 0.92) {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        savingsPercent: 0,
        width: video.videoWidth,
        height: video.videoHeight,
      };
    }

    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'video';
    const compressedFile = new File([compressedBlob], `${baseName}.webm`, {
      type: 'video/webm',
      lastModified: Date.now(),
    });

    return {
      file: compressedFile,
      originalBytes,
      compressedBytes: compressedFile.size,
      savingsPercent: Math.max(
        0,
        Math.round(((originalBytes - compressedFile.size) / originalBytes) * 100),
      ),
      width,
      height,
    };
  } catch {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      savingsPercent: 0,
    };
  } finally {
    URL.revokeObjectURL(videoUrl);
  }
}

function buildClientBlobPathname(folder: UploadFolder, fileName: string, contentType: string): string {
  const ext =
    contentType === 'image/webp'
      ? 'webp'
      : contentType === 'image/png'
        ? 'png'
        : contentType === 'image/avif'
          ? 'avif'
          : contentType === 'video/webm'
            ? 'webm'
            : contentType === 'video/mp4'
              ? 'mp4'
              : contentType === 'video/quicktime'
                ? 'mov'
                : 'jpg';
  const baseName =
    fileName
      .replace(/\.[^/.]+$/, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'midia';
  return `${folder}/${baseName}-${Date.now()}.${ext}`;
}

export async function uploadMediaToVercelBlob(
  file: File,
  folder: UploadFolder,
  options?: {
    maxDimension?: number;
    onStage?: (stage: 'compressing' | 'uploading', detail?: string) => void;
  },
): Promise<UploadedBlobResult> {
  const isVideo = file.type.startsWith('video/');
  const isImage = file.type.startsWith('image/');

  if (!isImage && !isVideo) {
    throw new Error('Selecione apenas arquivos de imagem (JPG, PNG, WebP) ou vídeo (MP4, WebM, MOV).');
  }

  options?.onStage?.(
    'compressing',
    isImage
      ? 'Otimizando imagem preservando alta nitidez...'
      : 'Analisando e otimizando vídeo...',
  );

  const compressed = isImage
    ? await compressImageFile(file, { maxDimension: options?.maxDimension })
    : await compressVideoFile(file, (pct) => {
        options?.onStage?.('compressing', `Otimizando vídeo (${pct}%)...`);
      });

  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Sessão administrativa expirada. Faça login novamente.');
  }
  const idToken = await currentUser.getIdToken();

  options?.onStage?.('uploading', 'Enviando arquivo para Vercel Blob Storage...');

  // Files <= 4 MB go through direct authenticated server upload (/api/upload)
  // Larger HD videos use Vercel Blob client upload (/api/blob/upload) to bypass serverless 4.5 MB limits
  if (compressed.file.size <= 4 * 1024 * 1024) {
    const query = new URLSearchParams({
      folder,
      filename: compressed.file.name,
    });
    const res = await fetch(`/api/upload?${query.toString()}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': compressed.file.type || (isVideo ? 'video/mp4' : 'image/webp'),
      },
      body: compressed.file,
    });

    const data = (await res.json().catch(() => ({}))) as {
      url?: string;
      pathname?: string;
      error?: string;
    };

    if (!res.ok || !data.url) {
      throw new Error(data.error || 'Não foi possível concluir o envio para o Vercel Blob.');
    }

    return {
      ...compressed,
      url: data.url,
      pathname: data.pathname || compressed.file.name,
      mediaType: isVideo ? 'video' : 'image',
    };
  }

  const pathname = buildClientBlobPathname(folder, compressed.file.name, compressed.file.type);
  const blob = await upload(pathname, compressed.file, {
    access: 'public',
    handleUploadUrl: '/api/blob/upload',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    multipart: compressed.file.size > 5 * 1024 * 1024,
    contentType: compressed.file.type,
    onUploadProgress: ({ percentage }) => {
      options?.onStage?.('uploading', `Enviando para Vercel Blob (${Math.round(percentage)}%)...`);
    },
  });

  return {
    ...compressed,
    url: blob.url,
    pathname: blob.pathname,
    mediaType: isVideo ? 'video' : 'image',
  };
}

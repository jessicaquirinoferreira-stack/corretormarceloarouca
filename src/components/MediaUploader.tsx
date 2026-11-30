import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Film,
  ImagePlus,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  formatBytesCompact,
  uploadMediaToVercelBlob,
  type UploadFolder,
} from '../lib/mediaCompression';

interface SingleUploadProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder: UploadFolder;
  accept?: 'image/*' | 'video/*' | 'image/*,video/*';
  maxDimension?: number;
  helperText?: string;
  allowManualUrl?: boolean;
}

export function MediaUploadField({
  label,
  value,
  onChange,
  folder,
  accept = 'image/*',
  maxDimension = 1920,
  helperText,
  allowManualUrl = false,
}: SingleUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [compressionStats, setCompressionStats] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const isVideoMode = accept === 'video/*';

  const processFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg('');
    setBusy(true);
    setCompressionStats('');
    try {
      const res = await uploadMediaToVercelBlob(file, folder, {
        maxDimension,
        onStage: (_stage, detail) => {
          setStatusText(detail || 'Processando arquivo...');
        },
      });
      onChange(res.url);
      if (res.savingsPercent > 0) {
        setCompressionStats(
          `Comprimido: ${formatBytesCompact(res.originalBytes)} → ${formatBytesCompact(res.compressedBytes)} (-${res.savingsPercent}%)`,
        );
      } else {
        setCompressionStats(`Enviado otimizado (${formatBytesCompact(res.compressedBytes)})`);
      }
      setStatusText('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao enviar arquivo.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const looksLikeVideo =
    isVideoMode || /\.(mp4|webm|mov)(\?|$)/i.test(value) || value.includes('/videos/');

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#14181F]">{label}</label>
        {compressionStats && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#126149]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {compressionStats}
          </span>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          void processFile(dropped);
        }}
        className={`rounded-2xl border-2 border-dashed transition-colors p-4 bg-[#FAFAF8] ${
          isDragging
            ? 'border-[#126149] bg-[#126149]/5'
            : 'border-black/15 hover:border-[#9A7B4F]/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => void processFile(e.target.files?.[0])}
        />

        {value ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-full sm:w-36 aspect-[4/3] rounded-xl overflow-hidden bg-[#14181F] shrink-0 border border-black/10 flex items-center justify-center">
              {looksLikeVideo ? (
                value.includes('youtube.com') || value.includes('youtu.be') || value.includes('vimeo.com') ? (
                  <div className="text-center text-white/80 p-2 space-y-1">
                    <Film className="w-6 h-6 mx-auto text-[#D4B483]" />
                    <p className="text-[10px]">Vídeo externo vinculado</p>
                  </div>
                ) : (
                  <video
                    src={value}
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                )
              ) : (
                <img
                  src={value}
                  alt={label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-2.5 w-full">
              <p className="text-[11px] font-mono text-[#525866] truncate">{value}</p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#14181F] text-white text-xs font-semibold hover:bg-[#9A7B4F] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5" />}
                  {busy ? statusText || 'Enviando...' : 'Substituir do dispositivo'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    onChange('');
                    setCompressionStats('');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remover
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-4 text-center space-y-2.5">
            <div className="mx-auto w-10 h-10 rounded-full bg-white border border-black/10 flex items-center justify-center text-[#9A7B4F]">
              {busy ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#126149]" />
              ) : isVideoMode ? (
                <Film className="w-5 h-5" />
              ) : (
                <ImagePlus className="w-5 h-5" />
              )}
            </div>
            <div>
              <button
                type="button"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#126149] text-white text-xs font-semibold hover:bg-[#0E4D3A] transition-colors cursor-pointer disabled:opacity-60"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                {busy ? statusText || 'Comprimindo e enviando...' : 'Escolher do dispositivo (Vercel Blob)'}
              </button>
            </div>
            <p className="text-[11px] text-[#525866]">
              {helperText ||
                (isVideoMode
                  ? 'Arraste ou envie vídeo MP4, WebM ou MOV — otimização automática antes do envio.'
                  : 'Arraste ou envie JPG, PNG ou WebP — compressão inteligente sem perda visível de qualidade.')}
            </p>
          </div>
        )}
      </div>

      {allowManualUrl && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              isVideoMode
                ? 'Ou cole URL do YouTube / vídeo externo...'
                : 'Ou informe URL direta da imagem...'
            }
            className="w-full rounded-xl border border-black/15 px-3 py-1.5 text-xs font-mono text-[#525866] bg-white"
          />
        </div>
      )}

      {errorMsg && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 leading-relaxed">
          {errorMsg}
        </p>
      )}
    </div>
  );
}

interface MultiUploadProps {
  label: string;
  urls: string[];
  onChange: (nextUrls: string[]) => void;
  folder: UploadFolder;
  maxItems: number;
  maxDimension?: number;
  helperText?: string;
}

export function MultiMediaUploadField({
  label,
  urls,
  onChange,
  folder,
  maxItems,
  maxDimension = 1920,
  helperText,
}: MultiUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [summaryMsg, setSummaryMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg('');
    setSummaryMsg('');

    const remainingSlots = Math.max(0, maxItems - urls.length);
    if (remainingSlots === 0) {
      setErrorMsg(`Limite máximo de ${maxItems} arquivos atingido.`);
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    setBusy(true);

    let totalOriginal = 0;
    let totalCompressed = 0;
    const uploaded: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const res = await uploadMediaToVercelBlob(f, folder, {
          maxDimension,
          onStage: (_stage, detail) => {
            setProgressMsg(`Arquivo ${i + 1}/${files.length}: ${detail || 'processando...'}`);
          },
        });
        uploaded.push(res.url);
        totalOriginal += res.originalBytes;
        totalCompressed += res.compressedBytes;
      }

      onChange([...urls, ...uploaded]);
      const savedPct =
        totalOriginal > 0
          ? Math.max(0, Math.round(((totalOriginal - totalCompressed) / totalOriginal) * 100))
          : 0;
      setSummaryMsg(
        `${uploaded.length} arquivo(s) enviado(s): ${formatBytesCompact(totalOriginal)} → ${formatBytesCompact(totalCompressed)}${savedPct > 0 ? ` (-${savedPct}%)` : ''}`,
      );
      setProgressMsg('');
    } catch (err) {
      if (uploaded.length > 0) {
        onChange([...urls, ...uploaded]);
      }
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao enviar arquivos selecionados.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= urls.length) return;
    const next = [...urls];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const removeItem = (idx: number) => {
    onChange(urls.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#14181F]">
          {label} ({urls.length}/{maxItems})
        </label>
        {summaryMsg && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#126149]">
            <Sparkles className="w-3.5 h-3.5" />
            {summaryMsg}
          </span>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-5 text-center space-y-2.5 bg-[#FAFAF8] transition-colors ${
          isDragging
            ? 'border-[#126149] bg-[#126149]/5'
            : 'border-black/15 hover:border-[#9A7B4F]/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => void handleFiles(e.target.files)}
        />
        <button
          type="button"
          disabled={busy || urls.length >= maxItems}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#14181F] text-white text-xs font-semibold hover:bg-[#9A7B4F] transition-colors cursor-pointer disabled:opacity-50"
        >
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
          {busy ? progressMsg || 'Enviando lote...' : 'Adicionar fotos do dispositivo'}
        </button>
        <p className="text-[11px] text-[#525866]">
          {helperText || 'Selecione várias fotos de uma vez. Todas são comprimidas antes de salvar no Vercel Blob.'}
        </p>
      </div>

      {urls.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {urls.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative rounded-xl overflow-hidden border border-black/10 bg-white"
            >
              <img
                src={url}
                alt={`${label} ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
              <div className="p-1.5 flex items-center justify-between gap-1 bg-white border-t border-black/8">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="p-1 rounded hover:bg-black/5 disabled:opacity-30 cursor-pointer"
                    aria-label="Mover para esquerda"
                  >
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === urls.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="p-1 rounded hover:bg-black/5 disabled:opacity-30 cursor-pointer"
                    aria-label="Mover para direita"
                  >
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label="Remover imagem"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {errorMsg && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 leading-relaxed">
          {errorMsg}
        </p>
      )}
    </div>
  );
}

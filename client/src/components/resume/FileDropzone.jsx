import { useRef, useState } from 'react';
import { UploadCloud, FileText, X, CheckCircle2 } from 'lucide-react';
import { validateResumeFile } from '../../utils/fileValidation';

export default function FileDropzone({ file, onFile, onClear, disabled, progress, status }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState(null);

  const pick = (f) => {
    const err = validateResumeFile(f);
    setError(err);
    if (!err) onFile(f);
  };

  if (file) {
    const uploading = typeof progress === 'number' && progress < 100;
    const ext = file.name.split('.').pop()?.toUpperCase();
    return (
      <div className="rounded-xl border border-white/[0.09] bg-white/[0.02] p-3.5 animate-fade-in">
        <div className="flex items-center gap-3">
          <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-500/12 text-brand-300 ring-1 ring-inset ring-brand-400/20">
            <FileText className="h-5 w-5" aria-hidden />
            <span className="absolute -bottom-1 -right-1 rounded bg-ink-700 px-1 text-[9px] font-semibold text-slate-300 ring-1 ring-white/10">{ext}</span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-100">{file.name}</p>
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              {(file.size / 1024).toFixed(0)} KB
              {status === 'ready' && (
                <span className="flex items-center gap-1 text-emerald-300">
                  · <CheckCircle2 className="h-3 w-3" aria-hidden /> Text extracted
                </span>
              )}
              {uploading && <span>· Uploading {progress}%</span>}
            </p>
          </div>
          {!disabled && (
            <button onClick={onClear} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-white/[0.06] hover:text-white" aria-label="Remove file">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {uploading && (
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
            <div className="h-full rounded-full bg-brand-400 transition-[width]" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        className={`group relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed px-6 py-11 text-center transition-[border-color,background-color] ${drag ? 'border-brand-400 bg-brand-500/[0.08]' : 'border-white/[0.12] bg-white/[0.015] hover:border-brand-400/50 hover:bg-white/[0.03]'}`}
      >
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
        <span className={`relative mb-4 grid h-12 w-12 place-items-center rounded-xl bg-brand-500/12 text-brand-300 ring-1 ring-inset ring-brand-400/25 transition-transform ${drag ? 'scale-110' : 'group-hover:-translate-y-0.5'}`}>
          <UploadCloud className="h-6 w-6" aria-hidden />
        </span>
        <span className="relative text-sm font-medium text-slate-100">
          {drag ? 'Drop to upload' : (
            <>
              Drag & drop your resume, or <span className="text-brand-300 underline decoration-brand-400/40 underline-offset-4">browse</span>
            </>
          )}
        </span>
        <span className="relative mt-1.5 text-xs text-slate-500">PDF or DOCX · up to 5 MB · text-based files</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="sr-only"
        aria-label="Upload resume"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {error && (
        <p className="mt-2 text-[13px] text-rose-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

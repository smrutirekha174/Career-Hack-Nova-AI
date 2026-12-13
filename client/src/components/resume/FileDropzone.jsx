import { useRef, useState } from 'react';
import { UploadCloud, X, Check, Loader2 } from 'lucide-react';
import { validateResumeFile } from '../../utils/fileValidation';

function DocArt({ active }) {
  return (
    <div className="relative mx-auto mb-6 h-[74px] w-[64px]" aria-hidden>
      <span className={`absolute left-1 top-2 h-[66px] w-[52px] -rotate-6 rounded-md border bg-slate-50 transition-transform ${active ? '-translate-x-1 -rotate-12 border-brand-200' : 'border-slate-200'}`} />
      <span className={`absolute right-0 top-0 flex h-[70px] w-[54px] flex-col gap-1.5 rounded-md border bg-white p-2.5 shadow-[0_6px_14px_-8px_rgb(13_22_40/0.3)] transition-transform ${active ? 'translate-x-1 -translate-y-1 rotate-3 border-brand-300' : 'border-slate-200'}`}>
        <span className="h-1.5 w-6 rounded-full bg-navy-900/80" />
        <span className="h-1 w-full rounded-full bg-slate-200" />
        <span className="h-1 w-4/5 rounded-full bg-slate-200" />
        <span className="h-1 w-full rounded-full bg-slate-200" />
        <span className="h-1 w-3/5 rounded-full bg-slate-200" />
      </span>
      <span className={`absolute -bottom-2 -right-3 grid h-7 w-7 place-items-center rounded-full text-white shadow-md transition-colors ${active ? 'bg-brand-500' : 'bg-navy-900'}`}>
        <UploadCloud className="h-3.5 w-3.5" aria-hidden />
      </span>
    </div>
  );
}

/** Resume upload: a large drop target, then a file row with real upload / extraction status. */
export default function FileDropzone({ file, onFile, onClear, disabled, progress, status, compact = false }) {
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
    const ext = file.name.split('.').pop()?.toUpperCase().slice(0, 4) || 'FILE';
    return (
      <div className="rounded-[12px] border border-slate-200 bg-white p-3.5">
        <div className="flex items-center gap-3.5">
          <span className="grid h-11 w-10 shrink-0 place-items-center rounded-md bg-navy-900 text-[10px] font-semibold tracking-wide text-white">{ext}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-medium text-slate-900">{file.name}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12.5px] text-slate-500">
              <span>{(file.size / 1024).toFixed(0)} KB</span>
              {status === 'ready' ? (
                <span className="flex items-center gap-1 font-medium text-emerald-700">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden /> Text extracted
                </span>
              ) : uploading ? (
                <span>Uploading {progress}%</span>
              ) : (
                disabled && (
                  <span className="flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> Reading
                  </span>
                )
              )}
            </p>
          </div>
          {!disabled && (
            <button onClick={onClear} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800" aria-label="Remove file">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {uploading && (
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
            <div className="h-full rounded-full bg-brand-500 transition-[width]" style={{ width: `${progress}%` }} />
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
        className={`group flex w-full flex-col items-center justify-center rounded-[var(--radius-card)] border-[1.5px] border-dashed px-6 text-center transition-colors ${compact ? 'py-8' : 'py-12 sm:py-14'} ${drag ? 'border-brand-500 bg-brand-50/60' : 'border-slate-300 bg-white hover:border-slate-400'}`}
      >
        <DocArt active={drag} />
        <span className="display text-[20px] leading-tight">{drag ? 'Release to upload' : 'Drop your resume here'}</span>
        <span className="mt-1.5 text-[13.5px] text-slate-500">
          or <span className="font-medium text-brand-600 underline decoration-brand-200 underline-offset-4 group-hover:decoration-brand-500">browse your files</span>
        </span>
        <span className="mt-5 flex items-center gap-2 text-[11.5px] text-slate-500">
          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-medium">PDF</span>
          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-medium">DOCX</span>
          <span>· up to 5 MB · text-based files</span>
        </span>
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
        <p className="mt-2.5 text-[13px] text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

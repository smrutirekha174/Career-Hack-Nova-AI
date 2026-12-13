import { useRef, useState } from 'react';
import { Upload, FileText, X, Check } from 'lucide-react';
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
    return (
      <div className="rounded-md border border-white/[0.09] px-3 py-2.5">
        <div className="flex items-center gap-3">
          <FileText className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] text-zinc-100">{file.name}</p>
            <p className="flex items-center gap-1.5 text-[12px] text-zinc-500">
              {(file.size / 1024).toFixed(0)} KB
              {status === 'ready' && (
                <span className="flex items-center gap-1 text-emerald-400">
                  · <Check className="h-3 w-3" aria-hidden /> text extracted
                </span>
              )}
              {uploading && <span>· uploading {progress}%</span>}
            </p>
          </div>
          {!disabled && (
            <button onClick={onClear} className="grid h-7 w-7 place-items-center rounded text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-100" aria-label="Remove file">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {uploading && (
          <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-white/[0.06]" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
            <div className="h-full bg-zinc-300 transition-[width]" style={{ width: `${progress}%` }} />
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
        className={`flex w-full flex-col items-center justify-center rounded-md border border-dashed px-6 py-9 text-center transition-colors ${drag ? 'border-brand-500 bg-brand-500/[0.05]' : 'border-white/[0.14] hover:border-white/[0.24] hover:bg-white/[0.015]'}`}
      >
        <Upload className="mb-2.5 h-5 w-5 text-zinc-500" aria-hidden />
        <span className="text-[13.5px] text-zinc-200">{drag ? 'Drop to upload' : 'Drop your resume here, or click to browse'}</span>
        <span className="mt-1 text-[12px] text-zinc-500">PDF or DOCX, up to 5 MB</span>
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
        <p className="mt-2 text-[13px] text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

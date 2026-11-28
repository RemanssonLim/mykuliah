import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { FileText, UploadCloud } from 'lucide-react';
import { MAX_FILE_LABEL, UPLOAD_HINT } from '@/constants/config';
import { formatFileSize } from '@/utils/format';

export function FileDropzone({
  file,
  onFile,
  disabled = false,
  accept = '',
  hint = UPLOAD_HINT,
}: {
  file: File | null;
  onFile: (file: File | null) => void;
  disabled?: boolean;
  accept?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(false);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setActive(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) onFile(dropped);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  if (file) {
    return (
      <div>
        <div className="file-chip">
          <div className="file-chip__icon"><FileText size={18} /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="bold ellipsis">{file.name}</div>
            <div className="muted tiny">{formatFileSize(file.size)}</div>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onFile(null)} disabled={disabled}>Ganti</button>
        </div>
        <div className="dropzone__footer">Semua format · maks. {MAX_FILE_LABEL}</div>
      </div>
    );
  }

  return (
    <div
      className={`dropzone${active ? ' dropzone--active' : ''}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={handleKeyDown}
      onDragEnter={(event) => { event.preventDefault(); setActive(true); }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => { event.preventDefault(); setActive(false); }}
      onDrop={handleDrop}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label="Unggah berkas: klik atau tarik file ke sini"
      aria-disabled={disabled}
    >
      <div className="dropzone__icon"><UploadCloud size={22} /></div>
      <div className="dropzone__title">Tarik berkas ke sini atau klik untuk memilih</div>
      <div className="dropzone__hint">{hint}</div>
      <div className="dropzone__footer">Semua format · maks. {MAX_FILE_LABEL}</div>
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        accept={accept}
        disabled={disabled}
        onChange={(event) => onFile(event.target.files?.[0] ?? null)}
      />
    </div>
  );
}

import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { FileText, Paperclip, UploadCloud, X } from 'lucide-react';
import { toast } from 'sonner';
import { MAX_FILE_LABEL, UPLOAD_HINT } from '@/constants/config';
import { formatFileSize } from '@/utils/format';

const MAX_BYTES = 25 * 1024 * 1024;

export function MultiFileDropzone({
  files,
  onChange,
  disabled = false,
  maxFiles = 8,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  disabled?: boolean;
  maxFiles?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(false);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || disabled) return;
    const next = [...files];
    for (const picked of Array.from(incoming)) {
      if (next.length >= maxFiles) {
        toast.error(`Maksimal ${maxFiles} lampiran per tugas.`);
        break;
      }
      if (picked.size > MAX_BYTES) {
        toast.error(`"${picked.name}" melebihi ${MAX_FILE_LABEL}.`);
        continue;
      }
      if (picked.size === 0) {
        toast.error(`"${picked.name}" kosong.`);
        continue;
      }
      const duplicate = next.some((file) => file.name === picked.name && file.size === picked.size);
      if (!duplicate) next.push(picked);
    }
    onChange(next);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setActive(false);
    addFiles(event.dataTransfer.files);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  const full = files.length >= maxFiles;

  return (
    <div className="upload-field">
      {!full && (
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
          aria-label="Unggah lampiran: klik atau tarik beberapa file ke sini"
          aria-disabled={disabled}
        >
          <div className="dropzone__icon"><UploadCloud size={22} /></div>
          <div className="dropzone__title">Tarik berkas ke sini atau klik untuk memilih</div>
          <div className="dropzone__hint">{UPLOAD_HINT} · hingga {maxFiles} berkas</div>
          <div className="dropzone__footer">Semua format · maks. {MAX_FILE_LABEL} / berkas</div>
          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            multiple
            disabled={disabled}
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = '';
            }}
          />
        </div>
      )}

      {files.length > 0 && (
        <ul className="upload-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${index}`} className="upload-list__item">
              <span className="upload-list__icon"><FileText size={15} /></span>
              <span className="upload-list__body">
                <span className="upload-list__name">{file.name}</span>
                <span className="upload-list__meta">{formatFileSize(file.size)}</span>
              </span>
              <button
                type="button"
                className="upload-list__remove"
                onClick={() => onChange(files.filter((_, itemIndex) => itemIndex !== index))}
                aria-label={`Hapus ${file.name}`}
                disabled={disabled}
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="upload-field__foot">
        <span className="upload-field__count"><Paperclip size={12} aria-hidden /> {files.length}/{maxFiles} berkas</span>
        <span className="upload-field__hint">Semua format · maks. {MAX_FILE_LABEL}</span>
      </div>
    </div>
  );
}

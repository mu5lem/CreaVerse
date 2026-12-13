import React, { useEffect, useRef, useState } from "react";
import { Download, FileText, Image as ImageIcon, Paperclip, X } from "lucide-react";
import { DiscussionMediaAttachment } from "../../types/discussion";
import {
  ALLOWED_MIME,
  MAX_ATTACHMENTS,
  MAX_DOC_BYTES,
  MAX_IMAGE_BYTES,
  pendingFiles,
} from "../../services/discussionRepository";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface MediaAttachmentPickerProps {
  attachments: DiscussionMediaAttachment[];
  onChange: (next: DiscussionMediaAttachment[]) => void;
  compact?: boolean;
}

export function MediaAttachmentPicker({
  attachments,
  onChange,
  compact = false,
}: MediaAttachmentPickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError("");
    setBusy(true);
    try {
      const added: DiscussionMediaAttachment[] = [];
      for (const file of Array.from(fileList)) {
        if (attachments.length + added.length >= MAX_ATTACHMENTS) {
          setError(`You can attach up to ${MAX_ATTACHMENTS} files per post.`);
          break;
        }
        const kind = ALLOWED_MIME[file.type.toLowerCase()];
        if (!kind) {
          setError(`"${file.name}" is not supported. Use a photo (JPG, PNG, WebP, GIF) or a PDF.`);
          continue;
        }
        if (kind === "image" && file.size > MAX_IMAGE_BYTES) {
          setError(`"${file.name}" is over the 5 MB photo limit.`);
          continue;
        }
        if (kind === "document" && file.size > MAX_DOC_BYTES) {
          setError(`"${file.name}" is over the 10 MB PDF limit.`);
          continue;
        }
        const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        pendingFiles.set(id, file);
        added.push({
          id,
          name: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          kind,
          url: URL.createObjectURL(file),
        });
      }
      if (added.length > 0) onChange([...attachments, ...added]);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeAttachment = (id: string) => {
    pendingFiles.delete(id);
    onChange(attachments.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <button
          type="button"
          disabled={busy || attachments.length >= MAX_ATTACHMENTS}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--ember)] transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Paperclip className="w-3.5 h-3.5 text-[var(--ember-text)]" />
          <span>
            {busy ? "Checking file..." : compact ? "Add photo / PDF" : "Attach a photo or PDF"}
          </span>
        </button>
        {!compact && (
          <span className="text-[11px] text-[var(--muted-foreground)]">
            Up to 3 files · Photos (5 MB) and PDFs (10 MB)
          </span>
        )}
      </div>

      {error && <div className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</div>}

      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--parchment)] text-xs max-w-full"
            >
              {att.kind === "image" ? (
                <img
                  src={att.url}
                  alt={att.name}
                  className="w-6 h-6 rounded object-cover shrink-0"
                />
              ) : (
                <FileText className="w-3.5 h-3.5 text-[var(--ember-text)] shrink-0" />
              )}
              <span className="truncate max-w-[160px] text-[var(--foreground)] font-medium">
                {att.name}
              </span>
              <span className="text-[10px] font-mono text-[var(--muted-foreground)]">
                {formatSize(att.sizeBytes)}
              </span>
              <button
                type="button"
                onClick={() => removeAttachment(att.id)}
                aria-label={`Remove ${att.name}`}
                className="text-[var(--muted-foreground)] hover:text-rose-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface MediaAttachmentGalleryProps {
  attachments?: DiscussionMediaAttachment[];
}

export function MediaAttachmentGallery({ attachments }: MediaAttachmentGalleryProps) {
  const [lightboxImage, setLightboxImage] = useState<DiscussionMediaAttachment | null>(null);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxImage]);

  if (!attachments || attachments.length === 0) return null;

  const images = attachments.filter((a) => a.kind === "image");
  const docs = attachments.filter((a) => a.kind === "document");

  return (
    <div className="space-y-2.5 pt-1">
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {images.map((img) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setLightboxImage(img)}
              className="group relative rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--parchment)] aspect-video text-left cursor-pointer"
            >
              <img
                src={img.url}
                alt={img.name}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
              />
              <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950/70 text-white text-[10px]">
                <ImageIcon className="w-2.5 h-2.5" />
                <span className="truncate max-w-[90px]">{img.name}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {docs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {docs.map((doc) => (
            <a
              key={doc.id}
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--parchment)]/80 hover:border-[var(--ember)] text-xs transition-colors"
            >
              <FileText className="w-4 h-4 text-[var(--ember-text)] shrink-0" />
              <span className="font-medium text-[var(--foreground)] truncate max-w-[200px]">
                {doc.name}
              </span>
              <span className="text-[11px] font-mono text-[var(--muted-foreground)]">
                {formatSize(doc.sizeBytes)}
              </span>
              <Download className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
            </a>
          ))}
        </div>
      )}

      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs p-4 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close image preview"
              className="absolute -top-10 right-0 px-3 py-1 rounded-lg bg-slate-900 text-white text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Close</span>
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.name}
              className="max-w-full max-h-[84vh] rounded-2xl border border-slate-700 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

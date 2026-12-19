import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { formatDateTime, type Post } from '../lib/postSchema';

interface PostDetailModalProps {
  post: Post | null;
  postNumber: number | null;
  onClose: () => void;
}

export function PostDetailModal({
  post,
  postNumber,
  onClose,
}: PostDetailModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!post) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-detail-title"
    >
      {/* Dimmed backdrop */}
      <div
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <article className="animate-card-enter relative z-10 w-full max-w-2xl max-h-[85vh] bg-surface border border-line rounded-2xl flex flex-col overflow-hidden">
        <header className="px-5 sm:px-7 pt-5 sm:pt-6 pb-4 border-b border-line flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-2">
            <h2
              id="post-detail-title"
              className="text-lg sm:text-xl font-bold text-ink tracking-tight leading-snug break-words"
            >
              {post.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-ink-muted tabular-nums">
              {postNumber !== null && (
                <>
                  <span className="font-mono">No. {postNumber}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className="font-medium text-ink/85">{post.author}</span>
              <span aria-hidden="true">·</span>
              <time
                dateTime={post.createdAt.toISOString()}
                className="font-mono text-xs sm:text-[13px]"
              >
                {formatDateTime(post.createdAt)}
              </time>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="상세 보기 닫기"
            className="w-10 h-10 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div className="px-5 sm:px-7 py-6 overflow-y-auto flex-1">
          <div className="text-[15px] sm:text-base text-ink leading-relaxed whitespace-pre-wrap break-words min-h-[120px]">
            {post.content}
          </div>
        </div>

        <footer className="px-5 sm:px-7 py-4 border-t border-line bg-canvas/50 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-miku-600 rounded-xl hover:bg-miku-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            목록으로
          </button>
        </footer>
      </article>
    </div>
  );
}

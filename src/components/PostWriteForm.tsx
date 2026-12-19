import { ArrowLeft } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import {
  AUTHOR_MAX_LENGTH,
  CONTENT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  validatePostInput,
} from '../lib/postSchema';

interface PostWriteFormProps {
  onSubmit: (title: string, author: string, content: string) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitError: string | null;
}

export function PostWriteForm({
  onSubmit,
  onCancel,
  isSubmitting,
  submitError,
}: PostWriteFormProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<'title' | 'author' | 'content' | null>(null);

  const titleRef = useRef<HTMLInputElement | null>(null);
  const authorRef = useRef<HTMLInputElement | null>(null);
  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = validatePostInput(title, author, content);
    if (!result.valid) {
      setValidationError(result.errorMessage ?? '빈 칸을 모두 입력해 주세요.');
      setErrorField(result.errorField ?? 'title');

      if (result.errorField === 'author') {
        authorRef.current?.focus();
      } else if (result.errorField === 'content') {
        contentRef.current?.focus();
      } else {
        titleRef.current?.focus();
      }
      return;
    }

    setValidationError(null);
    setErrorField(null);

    try {
      await onSubmit(result.title, result.author, result.content);
      setTitle('');
      setAuthor('');
      setContent('');
    } catch {
      // Parent displays submitError cleanly
    }
  };

  const clearFieldError = (field: 'title' | 'author' | 'content') => {
    if (errorField === field) {
      setValidationError(null);
      setErrorField(null);
    }
  };

  const activeError = validationError ?? submitError;

  return (
    <section
      aria-labelledby="write-heading"
      className="animate-card-enter bg-surface border border-line rounded-2xl p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-line">
        <div>
          <h2 id="write-heading" className="text-lg sm:text-xl font-semibold text-ink tracking-tight">
            새 글 작성
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            제목과 작성자 이름, 본문 내용을 입력한 뒤 등록하기를 눌러 주세요.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-sm font-medium text-ink-muted bg-canvas border border-line rounded-lg hover:text-ink hover:border-miku-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          목록으로
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_220px] gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="post-title" className="text-sm font-medium text-ink">
                제목
              </label>
              <span className="text-xs text-ink-muted tabular-nums">
                {title.length}/{TITLE_MAX_LENGTH}
              </span>
            </div>
            <input
              ref={titleRef}
              id="post-title"
              name="title"
              type="text"
              maxLength={TITLE_MAX_LENGTH}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearFieldError('title');
              }}
              placeholder="게시글 제목을 입력해 주세요"
              aria-invalid={errorField === 'title'}
              aria-describedby={activeError ? 'post-form-error' : undefined}
              disabled={isSubmitting}
              className={`w-full min-h-[46px] px-3.5 py-2.5 text-sm sm:text-[15px] text-ink bg-canvas/70 border rounded-xl placeholder:text-ink-muted/70 transition-colors focus:outline-none focus:bg-surface disabled:opacity-60 ${
                errorField === 'title'
                  ? 'border-rose-500 focus:border-rose-600 focus:ring-2 focus:ring-rose-200'
                  : 'border-line focus:border-miku-600 focus:ring-2 focus:ring-miku-400/25'
              }`}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="post-author" className="block text-sm font-medium text-ink">
              작성자 이름
            </label>
            <input
              ref={authorRef}
              id="post-author"
              name="author"
              type="text"
              maxLength={AUTHOR_MAX_LENGTH}
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                clearFieldError('author');
              }}
              placeholder="예: 미쿠 팬"
              autoComplete="nickname"
              aria-invalid={errorField === 'author'}
              aria-describedby={activeError ? 'post-form-error' : undefined}
              disabled={isSubmitting}
              className={`w-full min-h-[46px] px-3.5 py-2.5 text-sm sm:text-[15px] text-ink bg-canvas/70 border rounded-xl placeholder:text-ink-muted/70 transition-colors focus:outline-none focus:bg-surface disabled:opacity-60 ${
                errorField === 'author'
                  ? 'border-rose-500 focus:border-rose-600 focus:ring-2 focus:ring-rose-200'
                  : 'border-line focus:border-miku-600 focus:ring-2 focus:ring-miku-400/25'
              }`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="post-content" className="text-sm font-medium text-ink">
              본문 내용
            </label>
            <span className="text-xs text-ink-muted tabular-nums">
              {content.length}/{CONTENT_MAX_LENGTH}
            </span>
          </div>
          <textarea
            ref={contentRef}
            id="post-content"
            name="content"
            rows={8}
            maxLength={CONTENT_MAX_LENGTH}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              clearFieldError('content');
            }}
            placeholder="자유롭게 여러 줄로 내용을 작성해 주세요."
            aria-invalid={errorField === 'content'}
            aria-describedby={activeError ? 'post-form-error' : undefined}
            disabled={isSubmitting}
            className={`w-full px-3.5 py-3 text-sm sm:text-[15px] text-ink leading-relaxed bg-canvas/70 border rounded-xl placeholder:text-ink-muted/70 transition-colors focus:outline-none focus:bg-surface resize-y min-h-[200px] disabled:opacity-60 ${
              errorField === 'content'
                ? 'border-rose-500 focus:border-rose-600 focus:ring-2 focus:ring-rose-200'
                : 'border-line focus:border-miku-600 focus:ring-2 focus:ring-miku-400/25'
            }`}
          />
        </div>

        {activeError && (
          <div
            id="post-form-error"
            role="alert"
            aria-live="polite"
            className="text-sm font-medium text-rose-700"
          >
            {activeError}
          </div>
        )}

        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-sm font-medium text-ink bg-canvas border border-line rounded-xl hover:border-miku-600 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto min-h-[44px] px-7 py-2.5 text-sm font-semibold text-white bg-miku-600 rounded-xl hover:bg-miku-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 transition-all whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? '등록 중...' : '등록하기'}
          </button>
        </div>
      </form>
    </section>
  );
}

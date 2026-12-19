/**
 * Validation constants and helpers synchronized verbatim with firebase-blueprint.json
 * and firestore.rules (Post).
 */

export const TITLE_MIN_LENGTH = 1;
export const TITLE_MAX_LENGTH = 80;
export const AUTHOR_MIN_LENGTH = 1;
export const AUTHOR_MAX_LENGTH = 30;
export const CONTENT_MIN_LENGTH = 1;
export const CONTENT_MAX_LENGTH = 3000;
export const NON_WHITESPACE_PATTERN = '^[\\s\\S]*\\S[\\s\\S]*$';

const nonWhitespaceRegex = new RegExp(NON_WHITESPACE_PATTERN);

export interface Post {
  id: string;
  title: string;
  author: string;
  content: string;
  createdAt: Date;
}

export interface PostValidationResult {
  valid: boolean;
  title: string;
  author: string;
  content: string;
  errorField?: 'title' | 'author' | 'content';
  errorMessage?: string;
}

export function sanitizeSingleLine(value: string, maxLength: number): string {
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeMultiLine(value: string, maxLength: number): string {
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLength);
}

export function validatePostInput(
  rawTitle: string,
  rawAuthor: string,
  rawContent: string,
): PostValidationResult {
  const title = sanitizeSingleLine(rawTitle, TITLE_MAX_LENGTH);
  const author = sanitizeSingleLine(rawAuthor, AUTHOR_MAX_LENGTH);
  const content = sanitizeMultiLine(rawContent, CONTENT_MAX_LENGTH);

  const titleEmpty =
    title.length < TITLE_MIN_LENGTH || !nonWhitespaceRegex.test(title);
  const authorEmpty =
    author.length < AUTHOR_MIN_LENGTH || !nonWhitespaceRegex.test(author);
  const contentEmpty =
    content.length < CONTENT_MIN_LENGTH || !nonWhitespaceRegex.test(content);

  if (titleEmpty) {
    return {
      valid: false,
      title,
      author,
      content,
      errorField: 'title',
      errorMessage: '제목을 입력해 주세요.',
    };
  }

  if (authorEmpty) {
    return {
      valid: false,
      title,
      author,
      content,
      errorField: 'author',
      errorMessage: '작성자 이름을 입력해 주세요.',
    };
  }

  if (contentEmpty) {
    return {
      valid: false,
      title,
      author,
      content,
      errorField: 'content',
      errorMessage: '본문 내용을 입력해 주세요.',
    };
  }

  return {
    valid: true,
    title,
    author,
    content,
  };
}

/**
 * Formats a Date as `YYYY-MM-DD HH:mm`.
 */
export function formatDateTime(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * Formats a Date as `YYYY-MM-DD` for compact board table columns.
 */
export function formatDateShort(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

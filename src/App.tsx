import {
  addDoc,
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  type QueryDocumentSnapshot,
  serverTimestamp,
  startAfter,
  Timestamp,
} from 'firebase/firestore';
import { PenLine } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PostDetailModal } from './components/PostDetailModal';
import { PostList } from './components/PostList';
import { PostWriteForm } from './components/PostWriteForm';
import {
  db,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
} from './lib/firebase';
import type { Post } from './lib/postSchema';

const COLLECTION_NAME = 'posts';
const PAGE_SIZE = 50;
const BANNER_IMAGE_SRC = '/src/assets/images/miku_guestbook_banner_1797643629367.jpg';

type BoardView = 'list' | 'write';

function mapSnapshotDoc(docSnap: QueryDocumentSnapshot): Post {
  const data = docSnap.data({ serverTimestamps: 'estimate' });
  const rawCreatedAt = data.createdAt;
  const createdAt =
    rawCreatedAt instanceof Timestamp
      ? rawCreatedAt.toDate()
      : rawCreatedAt instanceof Date
        ? rawCreatedAt
        : typeof rawCreatedAt === 'string' || typeof rawCreatedAt === 'number'
          ? new Date(rawCreatedAt)
          : new Date();

  return {
    id: docSnap.id,
    title: typeof data.title === 'string' ? data.title : '(제목 없음)',
    author: typeof data.author === 'string' ? data.author : '',
    content: typeof data.content === 'string' ? data.content : '',
    createdAt: Number.isNaN(createdAt.getTime()) ? new Date() : createdAt,
  };
}

function BulletinBoardApp() {
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [olderPosts, setOlderPosts] = useState<Post[]>([]);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const [view, setView] = useState<BoardView>('list');
  const [selectedPost, setSelectedPost] = useState<{ post: Post; number: number } | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState(false);
  const [bannerFailed, setBannerFailed] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  const hasPaginatedRef = useRef(false);
  const successTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(null);
    hasPaginatedRef.current = false;

    const liveQuery = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc'),
      limit(PAGE_SIZE),
    );

    const unsubscribe = onSnapshot(
      liveQuery,
      (snapshot) => {
        const docs = snapshot.docs.map(mapSnapshotDoc);
        setRecentPosts(docs);
        if (!hasPaginatedRef.current) {
          setLastVisible(snapshot.docs[snapshot.docs.length - 1] ?? null);
          setHasMore(snapshot.docs.length === PAGE_SIZE);
        }
        setIsLoading(false);
      },
      (error) => {
        setIsLoading(false);
        if (isQuotaExceededError(error)) {
          setLoadError(
            '오늘의 게시판 읽기 한도를 초과했습니다. 내일 다시 확인해 주세요.',
          );
          return;
        }
        setLoadError('게시글 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
        try {
          handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
        } catch {
          // Keep user-facing error banner visible instead of crashing
        }
      },
    );

    return unsubscribe;
  }, [retryToken]);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        window.clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const handleLoadMore = async () => {
    if (!lastVisible || isLoadingMore) return;
    setIsLoadingMore(true);

    try {
      const nextQuery = query(
        collection(db, COLLECTION_NAME),
        orderBy('createdAt', 'desc'),
        startAfter(lastVisible),
        limit(PAGE_SIZE),
      );
      const snapshot = await getDocs(nextQuery);
      const nextItems = snapshot.docs.map(mapSnapshotDoc);

      hasPaginatedRef.current = true;
      setOlderPosts((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const uniqueNew = nextItems.filter((item) => !existingIds.has(item.id));
        return [...prev, ...uniqueNew];
      });
      setLastVisible(snapshot.docs[snapshot.docs.length - 1] ?? lastVisible);
      setHasMore(snapshot.docs.length === PAGE_SIZE);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setLoadError(
          '오늘의 게시판 읽기 한도를 초과했습니다. 내일 다시 확인해 주세요.',
        );
      } else {
        setLoadError('이전 게시글을 불러오지 못했습니다. 다시 시도해 주세요.');
      }
      try {
        handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
      } catch {
        // Error logged structurally
      }
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleAddPost = async (title: string, author: string, content: string) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await addDoc(collection(db, COLLECTION_NAME), {
        title,
        author,
        content,
        createdAt: serverTimestamp(),
      });
      setView('list');
      setSuccessNotice(true);
      if (successTimerRef.current) {
        window.clearTimeout(successTimerRef.current);
      }
      successTimerRef.current = window.setTimeout(() => {
        setSuccessNotice(false);
      }, 3600);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setSubmitError(
          '오늘의 게시판 등록 한도를 초과했습니다. 내일 다시 이용해 주세요.',
        );
      } else {
        setSubmitError('게시글 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.');
      }
      try {
        handleFirestoreError(error, OperationType.CREATE, COLLECTION_NAME);
      } catch (wrappedError) {
        throw wrappedError;
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const openWriteView = () => {
    setSubmitError(null);
    setSuccessNotice(false);
    setView('write');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openListView = () => {
    setSubmitError(null);
    setView('list');
  };

  const recentIds = new Set(recentPosts.map((post) => post.id));
  const posts = [
    ...recentPosts,
    ...olderPosts.filter((post) => !recentIds.has(post.id)),
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Top Bar Contract: 3 clean single-line zones */}
      <header className="sticky top-0 z-20 bg-canvas/90 backdrop-blur-sm border-b border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={openListView}
            className="text-base sm:text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 hover:text-miku-700 transition-colors cursor-pointer"
          >
            하츠네 미쿠 게시판
          </button>

          <nav
            aria-label="주요 메뉴"
            className="hidden sm:flex items-center gap-6 text-sm font-medium text-ink-muted"
          >
            <button
              type="button"
              onClick={openListView}
              className={`whitespace-nowrap shrink-0 hover:text-ink hover:underline underline-offset-4 transition-colors cursor-pointer ${
                view === 'list' ? 'text-ink font-semibold' : ''
              }`}
            >
              게시글 목록
            </button>
            <button
              type="button"
              onClick={openWriteView}
              className={`whitespace-nowrap shrink-0 hover:text-ink hover:underline underline-offset-4 transition-colors cursor-pointer ${
                view === 'write' ? 'text-ink font-semibold' : ''
              }`}
            >
              글쓰기
            </button>
          </nav>

          <button
            type="button"
            onClick={openWriteView}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-miku-600 rounded-lg hover:bg-miku-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
            글쓰기
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6">
        {/* Compact Editorial Hero */}
        <section
          aria-labelledby="page-title"
          className="bg-surface border border-line rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] items-stretch"
        >
          <div className="p-6 sm:p-8 flex flex-col justify-center gap-3">
            <p className="font-display text-xs sm:text-sm font-semibold tracking-wide text-miku-700">
              Hatsune Miku · 01
            </p>
            <h1
              id="page-title"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-tight [text-wrap:balance]"
            >
              하츠네 미쿠 게시판
            </h1>
            <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed max-w-lg">
              하츠네 미쿠에 대한 이야기, 추천 곡, 짧은 감상을 자유롭게 남겨 주세요. 로그인 없이 누구나 글을 쓰고 읽을 수 있어요.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs sm:text-sm text-ink-muted tabular-nums">
              <span>최신순 정렬</span>
              <span aria-hidden="true">·</span>
              <span>
                {isLoading ? '불러오는 중' : `전체 ${posts.length}개`}
              </span>
            </div>
          </div>

          <div className="relative min-h-[150px] sm:min-h-[180px] lg:min-h-full bg-gradient-to-br from-miku-50 via-surface to-miku-100/70">
            {!bannerFailed ? (
              <img
                src={BANNER_IMAGE_SRC}
                alt="하츠네 미쿠를 상징하는 민트색 트윈테일 리본과 마이크 일러스트"
                referrerPolicy="no-referrer"
                onError={() => setBannerFailed(true)}
                className="w-full h-full object-cover object-right lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 100"
                  className="w-full max-w-[220px] text-miku-400"
                  fill="none"
                >
                  <path
                    d="M12 62C48 18 88 86 124 44C160 8 192 70 228 34"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            )}
          </div>
        </section>

        {view === 'write' ? (
          <PostWriteForm
            onSubmit={handleAddPost}
            onCancel={openListView}
            isSubmitting={isSubmitting}
            submitError={submitError}
          />
        ) : (
          <section aria-labelledby="board-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-baseline gap-2.5">
                <h2
                  id="board-heading"
                  className="text-lg sm:text-xl font-semibold text-ink tracking-tight"
                >
                  게시글 목록
                </h2>
                <span className="text-xs sm:text-sm text-ink-muted tabular-nums">
                  {isLoading ? '불러오는 중...' : `${posts.length}건`}
                </span>
              </div>

              <button
                type="button"
                onClick={openWriteView}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-miku-600 rounded-xl hover:bg-miku-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PenLine className="w-4 h-4" aria-hidden="true" />
                새 글 쓰기
              </button>
            </div>

            {successNotice && (
              <div
                role="status"
                aria-live="polite"
                className="bg-miku-50 border border-miku-200 rounded-xl px-4 py-3 text-sm font-medium text-miku-800"
              >
                새 게시글이 등록되었어요.
              </div>
            )}

            {loadError && (
              <div
                role="alert"
                className="bg-surface border border-rose-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <p className="text-sm text-rose-700 font-medium">{loadError}</p>
                <button
                  type="button"
                  onClick={() => setRetryToken((t) => t + 1)}
                  className="min-h-[40px] px-4 py-2 text-sm font-medium text-ink bg-canvas border border-line rounded-lg hover:border-miku-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  다시 시도
                </button>
              </div>
            )}

            {isLoading ? (
              <div
                className="bg-surface border border-line rounded-2xl divide-y divide-line overflow-hidden"
                aria-busy="true"
              >
                {[0, 1, 2, 3, 4].map((slot) => (
                  <div
                    key={slot}
                    className="px-5 py-4 flex items-center justify-between gap-4 animate-pulse"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="h-3.5 w-8 rounded bg-line/70 shrink-0" />
                      <div className="h-4 w-2/3 max-w-sm rounded bg-line/70" />
                    </div>
                    <div className="hidden sm:block h-3.5 w-20 rounded bg-line/60" />
                    <div className="h-3.5 w-20 rounded bg-line/60" />
                  </div>
                ))}
              </div>
            ) : posts.length === 0 && !loadError ? (
              <div className="bg-surface border border-line rounded-2xl px-6 py-14 text-center space-y-3">
                <p className="text-base font-semibold text-ink">
                  아직 등록된 게시글이 없어요
                </p>
                <p className="text-sm text-ink-muted">
                  첫 번째 게시글을 작성해 게시판의 시작을 열어 보세요.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={openWriteView}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-miku-600 rounded-xl hover:bg-miku-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 transition-colors cursor-pointer"
                  >
                    <PenLine className="w-4 h-4" aria-hidden="true" />
                    첫 글 작성하기
                  </button>
                </div>
              </div>
            ) : (
              <PostList
                posts={posts}
                onSelectPost={(post, number) => setSelectedPost({ post, number })}
              />
            )}

            {hasMore && !isLoading && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="min-h-[44px] px-6 py-2.5 text-sm font-medium text-ink bg-surface border border-line rounded-xl hover:border-miku-600 hover:text-miku-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isLoadingMore ? '불러오는 중...' : '이전 게시글 더 보기'}
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="border-t border-line mt-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <span>하츠네 미쿠 게시판</span>
          <span>로그인 없이 자유롭게 나누는 이야기</span>
        </div>
      </footer>

      <PostDetailModal
        post={selectedPost?.post ?? null}
        postNumber={selectedPost?.number ?? null}
        onClose={() => setSelectedPost(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BulletinBoardApp />
    </ErrorBoundary>
  );
}

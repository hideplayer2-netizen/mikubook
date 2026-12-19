import { formatDateShort, type Post } from '../lib/postSchema';

interface PostListProps {
  posts: Post[];
  onSelectPost: (post: Post, postNumber: number) => void;
}

export function PostList({ posts, onSelectPost }: PostListProps) {
  const totalCount = posts.length;

  return (
    <div className="bg-surface border border-line rounded-2xl overflow-hidden">
      {/* Desktop semantic table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left table-fixed">
          <thead>
            <tr className="bg-canvas/75 border-b border-line text-xs font-semibold text-ink-muted">
              <th scope="col" className="w-20 px-5 py-3.5 text-center">
                번호
              </th>
              <th scope="col" className="px-5 py-3.5">
                제목
              </th>
              <th scope="col" className="w-36 px-5 py-3.5">
                작성자
              </th>
              <th scope="col" className="w-32 px-5 py-3.5 text-right">
                작성일
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {posts.map((post, index) => {
              const postNumber = totalCount - index;
              return (
                <tr
                  key={post.id}
                  className="hover:bg-miku-50/45 transition-colors"
                >
                  <td className="px-5 py-4 text-center font-mono text-xs text-ink-muted tabular-nums">
                    {postNumber}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => onSelectPost(post, postNumber)}
                      className="w-full text-left text-[15px] font-medium text-ink hover:text-miku-700 hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-miku-600 rounded-sm truncate cursor-pointer"
                    >
                      {post.title}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-sm text-ink-muted truncate">
                    {post.author}
                  </td>
                  <td className="px-5 py-4 text-right font-mono text-xs text-ink-muted tabular-nums whitespace-nowrap">
                    <time dateTime={post.createdAt.toISOString()}>
                      {formatDateShort(post.createdAt)}
                    </time>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked row layout */}
      <ul className="md:hidden divide-y divide-line">
        {posts.map((post, index) => {
          const postNumber = totalCount - index;
          return (
            <li key={post.id}>
              <button
                type="button"
                onClick={() => onSelectPost(post, postNumber)}
                className="w-full text-left px-4 py-4 hover:bg-miku-50/45 active:bg-miku-50/70 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-miku-600 transition-colors cursor-pointer"
              >
                <div className="text-[15px] font-medium text-ink leading-snug line-clamp-2">
                  {post.title}
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                  <span className="font-mono">No. {postNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[140px]">{post.author}</span>
                  <span aria-hidden="true">·</span>
                  <time
                    dateTime={post.createdAt.toISOString()}
                    className="font-mono whitespace-nowrap shrink-0"
                  >
                    {formatDateShort(post.createdAt)}
                  </time>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

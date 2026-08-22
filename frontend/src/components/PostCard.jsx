import { useState } from 'react';
import { Heart, MessageCircle, Pin, Trash2 } from 'lucide-react';
import { toggleLike, addComment, togglePin, deletePost } from '../api/posts';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [label, secs] of units) {
    const val = Math.floor(seconds / secs);
    if (val >= 1) return `${val} ${label}${val > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

export default function PostCard({ post, canModerate, onChange, onDeleted }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const isLiked = post.likes?.some((id) => id === user?._id || id?._id === user?._id);
  const isAuthor = post.author?._id === user?._id;

  const handleLike = async () => {
    setIsBusy(true);
    try {
      const result = await toggleLike(post._id);
      onChange?.({
        ...post,
        likes: result.liked
          ? [...(post.likes || []), user._id]
          : (post.likes || []).filter((id) => id !== user._id && id?._id !== user._id),
      });
    } catch {
      // silently ignore - like is low-stakes, avoid disrupting the feed with an error banner
    } finally {
      setIsBusy(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setIsBusy(true);
    try {
      const result = await addComment(post._id, commentText.trim());
      setCommentText('');
      onChange?.({ ...post, comments: result.comments });
    } catch {
      // keep the composer text so the user doesn't lose what they typed
    } finally {
      setIsBusy(false);
    }
  };

  const handlePin = async () => {
    setIsBusy(true);
    try {
      const result = await togglePin(post._id);
      onChange?.({ ...post, isPinned: result.isPinned });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    setIsBusy(true);
    try {
      await deletePost(post._id);
      onDeleted?.(post._id);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 transition-shadow hover:shadow-sm">
      {post.isPinned && (
        <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
          <Pin size={11} /> Pinned
        </span>
      )}
      {post.type === 'announcement' && (
        <span className="mb-2 ml-2 inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
          Announcement
        </span>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Avatar name={post.author?.name} size="sm" />
          <div>
            <p className="text-sm font-medium text-neutral-900">{post.author?.name || 'Unknown'}</p>
            <p className="text-xs text-neutral-400">{timeAgo(post.createdAt)}</p>
          </div>
        </div>
        <div className="flex gap-1">
          {canModerate && (
            <button
              onClick={handlePin}
              disabled={isBusy}
              title={post.isPinned ? 'Unpin' : 'Pin'}
              className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-amber-600"
            >
              <Pin size={16} />
            </button>
          )}
          {(isAuthor || canModerate) && (
            <button
              onClick={handleDelete}
              disabled={isBusy}
              title="Delete"
              className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      <p className="mt-3 whitespace-pre-line text-sm text-neutral-700">{post.text}</p>

      {post.imageUrls?.length > 0 && (
        <div
          className={`mt-3 grid gap-2 ${
            post.imageUrls.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
          }`}
        >
          {post.imageUrls.map((url) => (
            <img
              key={url}
              src={url}
              alt=""
              className="max-h-80 w-full rounded-lg object-cover"
              loading="lazy"
            />
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center gap-4 border-t border-neutral-100 pt-3">
        <button
          onClick={handleLike}
          disabled={isBusy}
          className={`flex items-center gap-1.5 text-sm transition-transform active:scale-95 ${
            isLiked ? 'text-red-600' : 'text-neutral-500 hover:text-red-500'
          }`}
        >
          <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} className="transition-transform" />
          {post.likes?.length || 0}
        </button>
        <button
          onClick={() => setShowComments((prev) => !prev)}
          className="flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-brand-700"
        >
          <MessageCircle size={16} />
          {post.comments?.length || 0}
        </button>
      </div>

      {showComments && (
        <div className="mt-3 animate-[fadeIn_0.15s_ease-out] border-t border-neutral-100 pt-3">
          <ul className="flex flex-col gap-2.5">
            {post.comments?.map((c) => (
              <li key={c._id} className="flex items-start gap-2">
                <Avatar name={c.author?.name} size="xs" />
                <p className="text-sm">
                  <span className="font-medium text-neutral-800">{c.author?.name || 'Unknown'}</span>{' '}
                  <span className="text-neutral-600">{c.text}</span>
                </p>
              </li>
            ))}
          </ul>
          <form onSubmit={handleComment} className="mt-3 flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 rounded-lg border border-neutral-300 px-3 py-1.5 text-sm outline-none transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-400"
            />
            <button
              type="submit"
              disabled={isBusy || !commentText.trim()}
              className="rounded-lg bg-neutral-100 px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-200 disabled:opacity-60"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

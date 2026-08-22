import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { createPost } from '../api/posts';
import { uploadImages } from '../api/uploads';

export default function PostComposer({ communityId, canAnnounce, onPosted }) {
  const [text, setText] = useState('');
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files || []).slice(0, 6 - files.length);
    if (selected.length === 0) return;
    setFiles((prev) => [...prev, ...selected].slice(0, 6));
    setPreviews((prev) => [...prev, ...selected.map((f) => URL.createObjectURL(f))].slice(0, 6));
    e.target.value = ''; // allow re-selecting the same file later
  };

  const removeImage = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setIsSubmitting(true);
    setError('');
    try {
      let imageUrls = [];
      if (files.length > 0) {
        const uploadResult = await uploadImages(files);
        imageUrls = uploadResult.urls;
      }

      const { post } = await createPost(communityId, {
        text: text.trim(),
        type: isAnnouncement ? 'announcement' : 'post',
        imageUrls,
      });
      setText('');
      setIsAnnouncement(false);
      setFiles([]);
      setPreviews([]);
      onPosted?.(post);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-neutral-200 bg-white p-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="Share an update with the community..."
        className="w-full resize-none rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400"
      />

      {previews.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {previews.map((src, i) => (
            <div key={src} className="relative">
              <img src={src} alt="" className="h-16 w-16 rounded-lg object-cover" />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute -right-1.5 -top-1.5 rounded-full bg-neutral-800 p-0.5 text-white"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <label className="flex cursor-pointer items-center gap-1.5 text-sm text-neutral-500 hover:text-brand-700">
            <ImagePlus size={18} />
            <span>Add photos</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp"
              multiple
              onChange={handleFileSelect}
              disabled={files.length >= 6}
              className="hidden"
            />
          </label>
          {canAnnounce && (
            <label className="flex items-center gap-2 text-sm text-neutral-600">
              <input
                type="checkbox"
                checked={isAnnouncement}
                onChange={(e) => setIsAnnouncement(e.target.checked)}
                className="rounded border-neutral-300"
              />
              Post as announcement
            </label>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting || !text.trim()}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Posting...' : 'Post'}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </form>
  );
}

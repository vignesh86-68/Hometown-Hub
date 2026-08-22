import { useState } from 'react';
import { createEvent } from '../api/events';
import FormField from './FormField';

export default function EventComposer({ communityId, onCreated }) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ title: '', location: '', startAt: '', description: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const { event } = await createEvent(communityId, {
        ...form,
        startAt: new Date(form.startAt).toISOString(),
      });
      setForm({ title: '', location: '', startAt: '', description: '' });
      setIsOpen(false);
      onCreated?.(event);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="rounded-2xl border border-dashed border-neutral-300 bg-white p-4 text-left text-sm font-medium text-brand-700 hover:border-brand-300"
      >
        + Create an event
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-neutral-200 bg-white p-4">
      <FormField label="Event title" id="title" required value={form.title} onChange={handleChange} />
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Date & time"
          id="startAt"
          type="datetime-local"
          required
          value={form.startAt}
          onChange={handleChange}
        />
        <FormField label="Location" id="location" value={form.location} onChange={handleChange} />
      </div>
      <div className="mt-4 flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-neutral-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          className="rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400"
        />
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Creating...' : 'Create event'}
        </button>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

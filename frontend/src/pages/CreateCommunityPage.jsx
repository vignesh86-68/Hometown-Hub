import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import { createCommunity } from '../api/communities';

export default function CreateCommunityPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', city: '', state: '', country: '', description: '' });
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);
    try {
      const { community } = await createCommunity(form);
      setSubmitted(true);
      setTimeout(() => navigate(`/communities/${community._id}`), 1500);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="font-medium text-brand-700">Community submitted!</p>
        <p className="mt-1 text-sm text-neutral-500">
          It's awaiting platform approval before it's publicly visible. Redirecting...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:px-6">
      <h1 className="text-xl font-semibold text-neutral-900">Start a community</h1>
      <p className="mt-1 text-sm text-neutral-500">
        New communities are reviewed by the platform team before they go live.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <FormField label="Community name" id="name" required value={form.name} onChange={handleChange} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField label="City / Village" id="city" required value={form.city} onChange={handleChange} />
          <FormField label="State" id="state" value={form.state} onChange={handleChange} />
          <FormField label="Country" id="country" value={form.country} onChange={handleChange} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="description" className="text-sm font-medium text-neutral-700">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            className="rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400"
            placeholder="What is this community about?"
          />
        </div>

        {submitError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Submitting...' : 'Submit for approval'}
        </button>
      </form>
    </div>
  );
}

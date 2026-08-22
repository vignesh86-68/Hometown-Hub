import { useState } from 'react';
import { MapPin, Users, Trash2 } from 'lucide-react';
import { toggleRsvp, deleteEvent } from '../api/events';
import { useAuth } from '../context/AuthContext';

function formatTime(dateString) {
  return new Date(dateString).toLocaleString(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// A small stacked month/day badge, like a page-a-day calendar - reads faster
// at a glance than an icon-plus-sentence date line, and gives the card an
// anchor point the way a real event listing would.
function DateBadge({ dateString }) {
  const date = new Date(dateString);
  const month = date.toLocaleString(undefined, { month: 'short' }).toUpperCase();
  const day = date.getDate();
  return (
    <div className="flex w-14 shrink-0 flex-col overflow-hidden rounded-xl border border-neutral-200">
      <div className="bg-brand-600 py-1 text-center text-[10px] font-semibold tracking-wide text-white">
        {month}
      </div>
      <div className="bg-white py-1.5 text-center text-lg font-bold leading-none text-neutral-900">
        {day}
      </div>
    </div>
  );
}

export default function EventCard({ event, canModerate, onChange, onDeleted }) {
  const { user } = useAuth();
  const [isBusy, setIsBusy] = useState(false);

  const isAttending = event.attendees?.some((a) => a === user?._id || a?._id === user?._id);
  const isCreator = event.createdBy?._id === user?._id;

  const handleRsvp = async () => {
    setIsBusy(true);
    try {
      const result = await toggleRsvp(event._id);
      onChange?.({
        ...event,
        attendees: result.attending
          ? [...(event.attendees || []), user._id]
          : (event.attendees || []).filter((a) => a !== user._id && a?._id !== user._id),
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Cancel this event?')) return;
    setIsBusy(true);
    try {
      await deleteEvent(event._id);
      onDeleted?.(event._id);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-3">
          <DateBadge dateString={event.startAt} />
          <div>
            <h3 className="font-semibold text-neutral-900">{event.title}</h3>
            <p className="mt-1 text-sm text-neutral-500">{formatTime(event.startAt)}</p>
            {event.location && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
                <MapPin size={14} /> {event.location}
              </p>
            )}
          </div>
        </div>
        {(isCreator || canModerate) && (
          <button
            onClick={handleDelete}
            disabled={isBusy}
            title="Cancel event"
            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {event.description && (
        <p className="mt-3 whitespace-pre-line text-sm text-neutral-600">{event.description}</p>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3">
        <span className="flex items-center gap-1.5 text-sm text-neutral-500">
          <Users size={14} /> {event.attendees?.length || 0} going
        </span>
        <button
          onClick={handleRsvp}
          disabled={isBusy}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors active:scale-95 ${
            isAttending
              ? 'bg-brand-50 text-brand-700 hover:bg-brand-100'
              : 'bg-brand-600 text-white hover:bg-brand-700'
          } disabled:opacity-60`}
        >
          {isAttending ? "You're going" : 'RSVP'}
        </button>
      </div>
    </div>
  );
}

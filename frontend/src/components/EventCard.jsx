import { useState } from 'react';
import { Calendar, MapPin, Users, Trash2 } from 'lucide-react';
import { toggleRsvp, deleteEvent } from '../api/events';
import { useAuth } from '../context/AuthContext';

function formatDateTime(dateString) {
  return new Date(dateString).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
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
    <div className="rounded-2xl border border-neutral-200 bg-white p-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-neutral-900">{event.title}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
            <Calendar size={14} /> {formatDateTime(event.startAt)}
          </p>
          {event.location && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
              <MapPin size={14} /> {event.location}
            </p>
          )}
        </div>
        {(isCreator || canModerate) && (
          <button
            onClick={handleDelete}
            disabled={isBusy}
            title="Cancel event"
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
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
          className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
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

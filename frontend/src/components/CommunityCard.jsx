import { Link } from 'react-router-dom';
import { MapPin, Users } from 'lucide-react';

export default function CommunityCard({ community }) {
  return (
    <Link
      to={`/communities/${community._id}`}
      className="block rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-sm"
    >
      <h3 className="font-semibold text-neutral-900">{community.name}</h3>
      <p className="mt-1 flex items-center gap-1 text-sm text-neutral-500">
        <MapPin size={14} />
        {community.location?.city}
        {community.location?.state ? `, ${community.location.state}` : ''}
      </p>
      {community.description && (
        <p className="mt-2 line-clamp-2 text-sm text-neutral-600">{community.description}</p>
      )}
      <p className="mt-3 flex items-center gap-1 text-xs text-neutral-400">
        <Users size={13} />
        {community.memberCount ?? 0} members
      </p>
    </Link>
  );
}

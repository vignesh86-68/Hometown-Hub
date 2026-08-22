import { Link } from 'react-router-dom';
import { MapPin, Users } from 'lucide-react';
import Avatar from './Avatar';

export default function CommunityCard({ community }) {
  return (
    <Link
      to={`/communities/${community._id}`}
      className="group block rounded-2xl border border-neutral-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <Avatar name={community.name} size="md" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-neutral-900 transition-colors group-hover:text-brand-700">
            {community.name}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-neutral-500">
            <MapPin size={13} />
            {community.location?.city}
            {community.location?.state ? `, ${community.location.state}` : ''}
          </p>
        </div>
      </div>
      {community.description && (
        <p className="mt-3 line-clamp-2 text-sm text-neutral-600">{community.description}</p>
      )}
      <p className="mt-3 flex items-center gap-1 text-xs text-neutral-400">
        <Users size={13} />
        {community.memberCount ?? 0} members
      </p>
    </Link>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import { listCommunities } from '../api/communities';
import CommunityCard from '../components/CommunityCard';
import { SkeletonCommunityCard } from '../components/Skeletons';

export default function CommunitiesPage() {
  const [communities, setCommunities] = useState([]);
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCommunities = async (params = {}) => {
    setIsLoading(true);
    setError('');
    try {
      const data = await listCommunities(params);
      setCommunities(data.communities);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadCommunities({ q: query || undefined, city: city || undefined });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold text-neutral-900">Discover communities</h1>
        <Link
          to="/communities/new"
          className="flex items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
        >
          <Plus size={16} /> Start a community
        </Link>
      </div>

      <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search communities..."
            className="w-full rounded-lg border border-neutral-300 py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-400"
          />
        </div>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City or village"
          className="rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-brand-400 focus:ring-2 focus:ring-brand-400 sm:w-56"
        />
        <button
          type="submit"
          className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
        >
          Search
        </button>
      </form>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {isLoading ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCommunityCard key={i} />
          ))}
        </div>
      ) : communities.length === 0 ? (
        <div className="mt-10 animate-[fadeIn_0.2s_ease-out] rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
          <p className="font-medium text-neutral-700">No communities found</p>
          <p className="mt-1 text-sm text-neutral-500">Be the first to start one for your hometown.</p>
        </div>
      ) : (
        <div className="mt-6 grid animate-[fadeIn_0.2s_ease-out] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {communities.map((c) => (
            <CommunityCard key={c._id} community={c} />
          ))}
        </div>
      )}
    </div>
  );
}

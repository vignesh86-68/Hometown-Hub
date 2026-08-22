import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { listMyCommunities } from '../api/communities';
import CommunityCard from '../components/CommunityCard';
import { SkeletonCommunityCard } from '../components/Skeletons';

export default function DashboardPage() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await listMyCommunities();
        setCommunities(data.communities);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-xl font-semibold text-neutral-900 animate-[fadeIn_0.2s_ease-out]">
        Welcome, {user?.name?.split(' ')[0]}
      </h1>
      <p className="mt-1 text-sm text-neutral-500">
        {user?.hometown?.city
          ? `Connected from ${user.hometown.city}${user.hometown.state ? `, ${user.hometown.state}` : ''}`
          : 'Complete your profile to find your community.'}
      </p>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-medium text-neutral-800">Your communities</h2>
        <Link to="/communities" className="text-sm font-medium text-brand-700 transition-colors hover:underline">
          Browse all
        </Link>
      </div>

      {isLoading ? (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SkeletonCommunityCard />
          <SkeletonCommunityCard />
        </div>
      ) : error ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : communities.length === 0 ? (
        <div className="mt-4 animate-[fadeIn_0.2s_ease-out] rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
          <Home className="mx-auto text-neutral-300" size={28} />
          <p className="mt-2 font-medium text-neutral-700">You haven't joined a community yet</p>
          <p className="mt-1 text-sm text-neutral-500">
            Find your hometown's community or start one of your own.
          </p>
          <Link
            to="/communities"
            className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            Discover communities
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid animate-[fadeIn_0.2s_ease-out] grid-cols-1 gap-4 sm:grid-cols-2">
          {communities.map((c) => (
            <CommunityCard key={c._id} community={c} />
          ))}
        </div>
      )}
    </div>
  );
}

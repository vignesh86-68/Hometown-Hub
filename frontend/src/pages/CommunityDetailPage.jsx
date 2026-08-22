import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, Users, Check, X } from 'lucide-react';
import { getCommunity, joinCommunity, leaveCommunity, updateMemberStatus } from '../api/communities';
import { listPosts } from '../api/posts';
import { listEvents } from '../api/events';
import { useAuth } from '../context/AuthContext';
import PostComposer from '../components/PostComposer';
import PostCard from '../components/PostCard';
import EventComposer from '../components/EventComposer';
import EventCard from '../components/EventCard';
import Avatar from '../components/Avatar';
import { SkeletonPostCard, SkeletonEventCard, SkeletonLine } from '../components/Skeletons';
import { Calendar } from 'lucide-react';

export default function CommunityDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [community, setCommunity] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [isActing, setIsActing] = useState(false);
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState('');
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState('');
  const [activeTab, setActiveTab] = useState('feed');

  const loadEvents = useCallback(async () => {
    setEventsLoading(true);
    setEventsError('');
    try {
      const data = await listEvents(id);
      setEvents(data.events);
    } catch (err) {
      setEventsError(err.message);
    } finally {
      setEventsLoading(false);
    }
  }, [id]);

  const loadPosts = useCallback(async () => {
    setPostsLoading(true);
    setPostsError('');
    try {
      const data = await listPosts(id);
      setPosts(data.posts);
    } catch (err) {
      setPostsError(err.message);
    } finally {
      setPostsLoading(false);
    }
  }, [id]);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getCommunity(id);
      setCommunity(data.community);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
    loadPosts();
    loadEvents();
  }, [load, loadPosts, loadEvents]);

  const myMembership = community?.members?.find((m) => m.user?._id === user?._id);
  const isStaff = myMembership?.status === 'approved' && ['moderator', 'admin'].includes(myMembership?.role);
  const approvedMembers = community?.members?.filter((m) => m.status === 'approved') || [];
  const pendingMembers = community?.members?.filter((m) => m.status === 'pending') || [];

  const handleJoin = async () => {
    setIsActing(true);
    setActionError('');
    try {
      await joinCommunity(id);
      setActionMessage('Join request submitted');
      await load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsActing(false);
    }
  };

  const handleLeave = async () => {
    setIsActing(true);
    setActionError('');
    try {
      await leaveCommunity(id);
      await load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsActing(false);
    }
  };

  const handleMemberDecision = async (userId, status) => {
    setIsActing(true);
    setActionError('');
    try {
      await updateMemberStatus(id, userId, status);
      await load();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsActing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="h-12 w-12 animate-pulse rounded-full bg-neutral-200" />
            <div className="flex-1">
              <SkeletonLine className="h-5 w-1/3" />
              <SkeletonLine className="mt-2 h-3 w-1/4" />
            </div>
          </div>
          <SkeletonLine className="mt-5 h-3 w-full" />
          <SkeletonLine className="mt-2 h-3 w-3/4" />
        </div>
      </div>
    );
  }

  if (error || !community) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 text-center">
        <p className="text-sm text-red-600">{error || 'Community not found'}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="animate-[fadeIn_0.2s_ease-out] rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-3">
            <Avatar name={community.name} size="lg" />
            <div>
              <h1 className="text-xl font-semibold text-neutral-900">{community.name}</h1>
              <p className="mt-1 flex items-center gap-1 text-sm text-neutral-500">
                <MapPin size={14} />
                {community.location?.city}
                {community.location?.state ? `, ${community.location.state}` : ''}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-neutral-400">
                <Users size={13} /> {approvedMembers.length} members
              </p>
            </div>
          </div>

          {!myMembership && (
            <button
              onClick={handleJoin}
              disabled={isActing}
              className="shrink-0 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:opacity-60"
            >
              Join community
            </button>
          )}
          {myMembership?.status === 'pending' && (
            <span className="shrink-0 rounded-lg bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700">
              Join request pending
            </span>
          )}
          {myMembership?.status === 'approved' && myMembership.role !== 'admin' && (
            <button
              onClick={handleLeave}
              disabled={isActing}
              className="shrink-0 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 disabled:opacity-60"
            >
              Leave community
            </button>
          )}
        </div>

        {community.description && (
          <p className="mt-4 whitespace-pre-line text-sm text-neutral-600">{community.description}</p>
        )}

        {actionMessage && <p className="mt-4 text-sm text-brand-700">{actionMessage}</p>}
        {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}
      </div>

      {isStaff && pendingMembers.length > 0 && (
        <div className="mt-6 animate-[fadeIn_0.2s_ease-out] rounded-2xl border border-neutral-200 bg-white p-6">
          <h2 className="font-semibold text-neutral-900">Pending join requests</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {pendingMembers.map((m) => (
              <li key={m.user?._id} className="flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-sm text-neutral-700">
                  <Avatar name={m.user?.name} size="sm" />
                  {m.user?.name || 'Unknown user'}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleMemberDecision(m.user?._id, 'approved')}
                    disabled={isActing}
                    className="flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-100"
                  >
                    <Check size={14} /> Approve
                  </button>
                  <button
                    onClick={() => handleMemberDecision(m.user?._id, 'rejected')}
                    disabled={isActing}
                    className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                  >
                    <X size={14} /> Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {myMembership?.status === 'approved' && (
        <div className="mt-6">
          <div className="flex gap-1 rounded-lg bg-neutral-100 p-1">
            <button
              onClick={() => setActiveTab('feed')}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-all ${
                activeTab === 'feed' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'
              }`}
            >
              Feed
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-all ${
                activeTab === 'events' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'
              }`}
            >
              Events
            </button>
          </div>

          {activeTab === 'feed' ? (
            <div className="mt-4 flex flex-col gap-4">
              <PostComposer communityId={id} canAnnounce={isStaff} onPosted={(post) => setPosts((prev) => [post, ...prev])} />

              {postsLoading ? (
                <>
                  <SkeletonPostCard />
                  <SkeletonPostCard />
                </>
              ) : postsError ? (
                <p className="text-sm text-red-600">{postsError}</p>
              ) : posts.length === 0 ? (
                <div className="animate-[fadeIn_0.2s_ease-out] rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
                  <p className="font-medium text-neutral-700">No posts yet</p>
                  <p className="mt-1 text-sm text-neutral-500">Be the first to share something with the community.</p>
                </div>
              ) : (
                posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    canModerate={isStaff}
                    onChange={(updated) => setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))}
                    onDeleted={(postId) => setPosts((prev) => prev.filter((p) => p._id !== postId))}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-4">
              <EventComposer communityId={id} onCreated={(event) => setEvents((prev) => [event, ...prev])} />

              {eventsLoading ? (
                <>
                  <SkeletonEventCard />
                  <SkeletonEventCard />
                </>
              ) : eventsError ? (
                <p className="text-sm text-red-600">{eventsError}</p>
              ) : events.length === 0 ? (
                <div className="animate-[fadeIn_0.2s_ease-out] rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
                  <Calendar className="mx-auto text-neutral-300" size={28} />
                  <p className="mt-2 font-medium text-neutral-700">No upcoming events</p>
                  <p className="mt-1 text-sm text-neutral-500">Start one for your community.</p>
                </div>
              ) : (
                events.map((event) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    canModerate={isStaff}
                    onChange={(updated) => setEvents((prev) => prev.map((e) => (e._id === updated._id ? updated : e)))}
                    onDeleted={(eventId) => setEvents((prev) => prev.filter((e) => e._id !== eventId))}
                  />
                ))
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="font-semibold text-neutral-900">Members</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {approvedMembers.map((m) => (
            <li key={m.user?._id} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2.5 text-neutral-700">
                <Avatar name={m.user?.name} size="sm" />
                {m.user?.name || 'Unknown user'}
              </span>
              {m.role !== 'member' && (
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs capitalize text-neutral-600">
                  {m.role}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

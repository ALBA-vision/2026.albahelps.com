'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChristmasTree } from '@/components/christmas-tree';

export default function VotePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [votes, setVotes] = useState<{ goal_id: string; position: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user?.id) {
      fetchVotes();
    }
  }, [session]);

  const fetchVotes = async () => {
    try {
      const res = await fetch('/api/votes');
      const data = await res.json();
      setVotes(data.votes || []);
    } catch (error) {
      console.error('Failed to fetch votes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVote = async (goalId: string, position: number) => {
    const res = await fetch('/api/votes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goalId, position }),
    });

    if (!res.ok) {
      const error = await res.json();
      alert(error.error || 'Failed to save vote');
      return;
    }

    // Refresh votes
    await fetchVotes();
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-8 px-4">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            2026 — The Year I Finally...
          </h1>
          <p className="text-slate-400">
            Place 5 stars on the tree for the goals that matter most to you
          </p>
        </div>

        {/* User info */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {session.user?.image && (
            <img 
              src={session.user.image} 
              alt="" 
              className="w-10 h-10 rounded-full"
            />
          )}
          <span className="text-white">{session.user?.name}</span>
        </div>

        {/* Christmas Tree */}
        <ChristmasTree votes={votes} onVote={handleVote} />

        {/* Submit button - only show when complete */}
        {votes.length === 5 && (
          <div className="mt-8 text-center">
            <button
              onClick={() => router.push('/results')}
              className="bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-900 font-bold py-4 px-8 rounded-xl text-lg shadow-lg shadow-yellow-400/25 hover:scale-105 transition-transform"
            >
              See My Results ✨
            </button>
          </div>
        )}
      </div>
    </div>
  );
}




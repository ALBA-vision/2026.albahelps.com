'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { goals } from '@/lib/goals';

interface Vote {
  goal_id: string;
  position: number;
}

export default function ResultsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [votes, setVotes] = useState<Vote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [prophecy, setProphecy] = useState<string | null>(null);
  const [isLoadingProphecy, setIsLoadingProphecy] = useState(false);
  const [prophecyError, setProphecyError] = useState<string | null>(null);
  const [shareSuccess, setShareSuccess] = useState(false);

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

  useEffect(() => {
    // Check for cached prophecy first (only if votes match)
    if (votes.length === 5) {
      const goalIds = votes.sort((a, b) => a.position - b.position).map(v => v.goal_id).join(',');
      const cachedGoalIds = sessionStorage.getItem('prophecy_goals');
      const cachedProphecy = sessionStorage.getItem('prophecy');
      
      if (cachedProphecy && cachedGoalIds === goalIds) {
        setProphecy(cachedProphecy);
        return;
      }
    }

    // Fetch prophecy when votes are loaded
    if (votes.length === 5 && !prophecy && !isLoadingProphecy && !prophecyError) {
      fetchProphecy();
    }
  }, [votes, prophecy, isLoadingProphecy, prophecyError]);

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

  const fetchProphecy = async () => {
    if (votes.length !== 5) return;

    setIsLoadingProphecy(true);
    setProphecyError(null);

    try {
      // Get goal titles in order
      const goalTitles = votes
        .sort((a, b) => a.position - b.position)
        .map(vote => {
          const goal = goals.find(g => g.id === vote.goal_id);
          return goal?.title || vote.goal_id;
        });

      const res = await fetch('/api/prophecy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goals: goalTitles }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to generate prophecy');
      }

      const data = await res.json();
      setProphecy(data.prophecy);
      // Cache prophecy in sessionStorage with goal IDs for validation
      const goalIds = votes.sort((a, b) => a.position - b.position).map(v => v.goal_id).join(',');
      sessionStorage.setItem('prophecy', data.prophecy);
      sessionStorage.setItem('prophecy_goals', goalIds);
    } catch (error: any) {
      console.error('Failed to fetch prophecy:', error);
      setProphecyError(error.message || 'Failed to generate prophecy. Please try again.');
    } finally {
      setIsLoadingProphecy(false);
    }
  };

  const handleShare = async () => {
    if (!prophecy) return;

    try {
      await navigator.clipboard.writeText(prophecy);
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      // Fallback: show text in alert
      alert(prophecy);
    }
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

  if (votes.length !== 5) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="text-center px-4">
          <p className="text-white text-xl mb-4">
            You need to select 5 goals first!
          </p>
          <button
            onClick={() => router.push('/vote')}
            className="bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-900 font-bold py-3 px-6 rounded-xl hover:scale-105 transition-transform"
          >
            Go to Voting
          </button>
        </div>
      </div>
    );
  }

  // Get selected goals in order
  const selectedGoals = votes
    .sort((a, b) => a.position - b.position)
    .map(vote => {
      const goal = goals.find(g => g.id === vote.goal_id);
      return goal;
    })
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Your 2026 Prophecy
          </h1>
          <p className="text-slate-400">
            The oracle has read your stars...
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

        {/* Selected Goals */}
        <div className="bg-slate-800/50 rounded-2xl p-6 mb-6 border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-4">
            Your 5 Chosen Goals
          </h2>
          <div className="space-y-3">
            {selectedGoals.map((goal, index) => (
              <div
                key={goal?.id}
                className="flex items-start gap-3 p-3 bg-slate-700/50 rounded-lg"
              >
                <span className="text-2xl">{goal?.emoji}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-400 font-semibold">#{index + 1}</span>
                    <h3 className="text-white font-semibold">{goal?.title}</h3>
                  </div>
                  <p className="text-slate-400 text-sm">{goal?.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prophecy Section */}
        <div className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 rounded-2xl p-6 mb-6 border border-purple-500/30">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>🔮</span>
            <span>Your 2026 Prophecy</span>
          </h2>

          {isLoadingProphecy && (
            <div className="text-center py-8">
              <div className="text-purple-400 text-lg mb-2">✨</div>
              <p className="text-slate-300 italic">
                The oracle is reading your stars...
              </p>
            </div>
          )}

          {prophecyError && (
            <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 mb-4">
              <p className="text-red-300 mb-3">{prophecyError}</p>
              <button
                onClick={fetchProphecy}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {prophecy && !isLoadingProphecy && (
            <div className="space-y-4">
              <div className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                {prophecy}
              </div>
              <button
                onClick={handleShare}
                className={`w-full py-3 px-4 rounded-lg font-semibold transition-all ${
                  shareSuccess
                    ? 'bg-green-600 text-white'
                    : 'bg-purple-600 hover:bg-purple-700 text-white'
                }`}
              >
                {shareSuccess ? '✓ Copied to Clipboard!' : 'Share My Prophecy'}
              </button>
            </div>
          )}
        </div>

        {/* Back button */}
        <div className="text-center">
          <button
            onClick={() => router.push('/vote')}
            className="text-slate-400 hover:text-white transition-colors"
          >
            ← Back to Voting
          </button>
        </div>
      </div>
    </div>
  );
}


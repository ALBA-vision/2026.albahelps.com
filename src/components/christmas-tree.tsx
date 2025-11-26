'use client';

import { useState } from 'react';
import { Goal, goals } from '@/lib/goals';

interface ChristmasTreeProps {
  votes: { goal_id: string; position: number }[];
  onVote: (goalId: string, position: number) => Promise<void>;
}

export function ChristmasTree({ votes, onVote }: ChristmasTreeProps) {
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const getVoteForPosition = (position: number) => {
    const vote = votes.find(v => v.position === position);
    if (!vote) return null;
    return goals.find(g => g.id === vote.goal_id);
  };

  const isGoalSelected = (goalId: string) => {
    return votes.some(v => v.goal_id === goalId);
  };

  const handleSlotClick = (position: number) => {
    setSelectedSlot(position);
  };

  const handleGoalSelect = async (goal: Goal) => {
    if (!selectedSlot || isLoading) return;
    
    setIsLoading(true);
    try {
      await onVote(goal.id, selectedSlot);
      setSelectedSlot(null);
    } finally {
      setIsLoading(false);
    }
  };

  const filledSlots = votes.length;
  const isComplete = filledSlots === 5;

  return (
    <div className="flex flex-col items-center">
      {/* Tree */}
      <div className="relative w-80 h-96">
        {/* Tree shape - CSS triangle */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div 
            className="w-0 h-0 border-l-[140px] border-r-[140px] border-b-[320px] border-l-transparent border-r-transparent border-b-green-700"
            style={{ filter: 'drop-shadow(0 0 20px rgba(34, 197, 94, 0.3))' }}
          />
        </div>
        
        {/* Tree trunk */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-16 bg-amber-800 rounded-b-lg" />

        {/* Star slots - positioned on the tree */}
        {[1, 2, 3, 4, 5].map((position) => {
          const goal = getVoteForPosition(position);
          const slotPositions = [
            { top: '8%', left: '50%' },      // Top
            { top: '30%', left: '30%' },     // Upper left
            { top: '30%', left: '70%' },     // Upper right
            { top: '55%', left: '25%' },     // Lower left
            { top: '55%', left: '75%' },     // Lower right
          ];
          const pos = slotPositions[position - 1];

          return (
            <button
              key={position}
              onClick={() => handleSlotClick(position)}
              className={`absolute w-14 h-14 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 ${
                goal
                  ? 'bg-yellow-400 shadow-lg shadow-yellow-400/50 scale-110'
                  : 'bg-white/20 border-2 border-dashed border-white/50 hover:bg-white/30 hover:scale-110'
              }`}
              style={{ top: pos.top, left: pos.left }}
            >
              {goal ? (
                <span className="text-2xl">{goal.emoji}</span>
              ) : (
                <span className="text-2xl text-white/50">⭐</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Progress indicator */}
      <div className="mt-6 text-center">
        <p className="text-white/80">
          {isComplete ? (
            <span className="text-green-400 font-semibold">✨ All 5 stars placed!</span>
          ) : (
            <span>{filledSlots}/5 stars placed</span>
          )}
        </p>
      </div>

      {/* Goal selection modal */}
      {selectedSlot !== null && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl max-w-lg w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b border-slate-700 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">
                Choose star #{selectedSlot}
              </h2>
              <button 
                onClick={() => setSelectedSlot(null)}
                className="text-white/60 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto max-h-[60vh]">
              <p className="text-slate-400 mb-4">
                What do you want to finally achieve in 2026?
              </p>
              
              <div className="space-y-2">
                {goals.map((goal) => {
                  const alreadySelected = isGoalSelected(goal.id);
                  
                  return (
                    <button
                      key={goal.id}
                      onClick={() => !alreadySelected && handleGoalSelect(goal)}
                      disabled={alreadySelected || isLoading}
                      className={`w-full p-4 rounded-xl text-left transition-all ${
                        alreadySelected
                          ? 'bg-slate-700/50 opacity-50 cursor-not-allowed'
                          : 'bg-slate-700 hover:bg-slate-600 hover:scale-[1.02]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{goal.emoji}</span>
                        <div>
                          <h3 className="text-white font-semibold">
                            {goal.title}
                            {alreadySelected && (
                              <span className="ml-2 text-xs text-yellow-400">★ Selected</span>
                            )}
                          </h3>
                          <p className="text-slate-400 text-sm">{goal.description}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




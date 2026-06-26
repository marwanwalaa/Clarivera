import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { SprintBlock } from '../types';
import { getBlockTypeLabel, getBlockTypeColor, formatDuration } from '../lib/sprintEngine';

interface BlockCardProps {
  block: SprintBlock;
  index: number;
  isActive?: boolean;
  isCompleted?: boolean;
}

export default function BlockCard({ block, index, isActive, isCompleted }: BlockCardProps) {
  const [showReasoning, setShowReasoning] = useState(false);

  return (
    <div
      className={`
        rounded-2xl border transition-all duration-300 overflow-hidden
        ${isActive ? 'border-amber-400 shadow-lg shadow-amber-100' : 'border-white/20'}
        ${isCompleted ? 'opacity-60' : ''}
        bg-white/80 backdrop-blur-sm
      `}
    >
      <div className="p-4 flex items-start gap-4">
        <div className={`
          w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0
          ${isCompleted ? 'bg-emerald-500 text-white' : isActive ? 'bg-amber-400 text-white' : 'bg-indigo-100 text-indigo-700'}
        `}>
          {isCompleted ? '✓' : index + 1}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="font-display font-semibold text-indigo-900">{block.title}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getBlockTypeColor(block.type)}`}>
              {getBlockTypeLabel(block.type)}
            </span>
            <span className="text-xs text-indigo-500">{formatDuration(block.duration)}</span>
          </div>
          <p className="text-sm text-indigo-700/80">{block.description}</p>
        </div>
      </div>

      <button
        onClick={() => setShowReasoning(!showReasoning)}
        className="w-full px-4 pb-3 flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 transition-colors"
      >
        {showReasoning ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        Why this block?
      </button>

      {showReasoning && (
        <div className="px-4 pb-4 pt-0">
          <p className="text-xs text-indigo-600/80 bg-indigo-50 rounded-xl p-3 italic">
            {block.reasoning}
          </p>
        </div>
      )}
    </div>
  );
}

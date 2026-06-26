import type { SprintBlock } from '../types';
import { computeCognitiveLoadPoints } from '../lib/sprintEngine';

interface CognitiveLoadChartProps {
  blocks: SprintBlock[];
  className?: string;
}

export default function CognitiveLoadChart({ blocks, className = '' }: CognitiveLoadChartProps) {
  const points = computeCognitiveLoadPoints(blocks);
  if (points.length < 2) return null;

  const width = 500;
  const height = 80;
  const padY = 8;
  const innerH = height - padY * 2;

  const toSvg = (pt: { x: number; y: number }) => ({
    sx: (pt.x / 100) * width,
    sy: height - padY - (pt.y / 10) * innerH,
  });

  const svgPoints = points.map(toSvg);

  // Build smooth polyline path
  const pathD = svgPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.sx} ${p.sy}`).join(' ');

  // Fill area
  const fillD = `${pathD} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div className={`w-full ${className}`}>
      <p className="text-xs text-indigo-500 mb-2 font-medium">Cognitive Load Curve</p>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="w-full h-16"
      >
        <defs>
          <linearGradient id="loadGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B2F6B" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#3B2F6B" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={fillD} fill="url(#loadGradient)" />
        <path d={pathD} fill="none" stroke="#3B2F6B" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div className="flex justify-between text-xs text-indigo-400 mt-1">
        <span>Low</span>
        <span>Cognitive load</span>
        <span>High</span>
      </div>
    </div>
  );
}

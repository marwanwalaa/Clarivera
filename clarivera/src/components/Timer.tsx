import { formatTime } from '../lib/sprintEngine';

interface TimerProps {
  secondsRemaining: number;
  totalSeconds: number;
  className?: string;
}

export default function Timer({ secondsRemaining, totalSeconds, className = '' }: TimerProps) {
  const progress = totalSeconds > 0 ? secondsRemaining / totalSeconds : 0;
  const circumference = 2 * Math.PI * 45;
  const dashOffset = circumference * (1 - progress);
  const isLow = secondsRemaining < 60;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg width="120" height="120" className="-rotate-90">
        <circle
          cx="60" cy="60" r="45"
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="4"
        />
        <circle
          cx="60" cy="60" r="45"
          fill="none"
          stroke={isLow ? '#E8A94D' : 'rgba(255,255,255,0.7)'}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-1000"
        />
      </svg>
      <span className={`absolute font-display font-semibold text-2xl ${isLow ? 'text-amber-400' : 'text-white'}`}>
        {formatTime(secondsRemaining)}
      </span>
    </div>
  );
}

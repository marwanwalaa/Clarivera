import { useState, useEffect } from 'react';
import { Lightbulb } from 'lucide-react';

interface MicroPromptProps {
  prompts: string[];
  className?: string;
}

export default function MicroPrompt({ prompts, className = '' }: MicroPromptProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setCurrentIndex(0);
    setVisible(true);
  }, [prompts]);

  if (!prompts.length) return null;

  const next = () => {
    setVisible(false);
    setTimeout(() => {
      setCurrentIndex((i) => (i + 1) % prompts.length);
      setVisible(true);
    }, 200);
  };

  return (
    <div className={`bg-amber-50 border border-amber-200 rounded-2xl p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <Lightbulb size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-xs font-semibold text-amber-700 mb-1">Try this</p>
          <p
            className={`text-sm text-amber-800 transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'}`}
          >
            {prompts[currentIndex]}
          </p>
        </div>
      </div>
      {prompts.length > 1 && (
        <button
          onClick={next}
          className="mt-3 text-xs text-amber-600 hover:text-amber-800 transition-colors ml-7"
        >
          Next prompt →
        </button>
      )}
    </div>
  );
}

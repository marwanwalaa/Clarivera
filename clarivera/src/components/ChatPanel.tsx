import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import type { ChatMessage, UserProfile, SprintSession, SprintBlock } from '../types';
import { streamChatMessage } from '../lib/anthropic';

interface ChatPanelProps {
  messages: ChatMessage[];
  onAddMessage: (msg: ChatMessage) => void;
  user: UserProfile;
  session: SprintSession;
  currentBlock: SprintBlock;
  timeRemaining: number;
  className?: string;
}

export default function ChatPanel({
  messages,
  onAddMessage,
  user,
  session,
  currentBlock,
  timeRemaining,
  className = '',
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  const send = async () => {
    const text = input.trim();
    if (!text || streaming) return;

    const userMsg: ChatMessage = { role: 'user', content: text, timestamp: Date.now() };
    onAddMessage(userMsg);
    setInput('');
    setStreaming(true);
    setStreamingText('');

    abortRef.current = new AbortController();
    let fullText = '';

    await streamChatMessage(
      [...messages, userMsg],
      user,
      session,
      currentBlock,
      timeRemaining,
      (token) => {
        fullText += token;
        setStreamingText(fullText);
      },
      () => {
        onAddMessage({ role: 'assistant', content: fullText, timestamp: Date.now() });
        setStreamingText('');
        setStreaming(false);
      },
      () => {
        setStreaming(false);
        setStreamingText('');
      },
      abortRef.current.signal
    );
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className={`flex flex-col bg-white/5 rounded-2xl overflow-hidden ${className}`}>
      <div className="px-4 py-3 border-b border-white/10">
        <p className="text-xs font-semibold text-white/60 uppercase tracking-wider">Ask Clarivera</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
        {messages.length === 0 && !streamingText && (
          <p className="text-sm text-white/40 text-center py-4">
            Ask anything about {session.subject}...
          </p>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`
                max-w-[85%] px-3 py-2 rounded-2xl text-sm
                ${msg.role === 'user'
                  ? 'bg-amber-400 text-indigo-950 rounded-br-sm'
                  : 'bg-white/10 text-white rounded-bl-sm'}
              `}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {streamingText && (
          <div className="flex justify-start">
            <div className="max-w-[85%] px-3 py-2 rounded-2xl rounded-bl-sm text-sm bg-white/10 text-white">
              {streamingText}
              <span className="inline-block w-1 h-3 bg-amber-400 ml-0.5 animate-pulse" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="p-3 border-t border-white/10 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask a question..."
          disabled={streaming}
          className="flex-1 bg-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm border-none outline-none focus:ring-1 focus:ring-amber-400/50"
        />
        <button
          onClick={send}
          disabled={!input.trim() || streaming}
          className="p-2 rounded-xl bg-amber-400 text-indigo-950 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

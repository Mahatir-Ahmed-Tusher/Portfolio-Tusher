import { useState, useEffect, useRef } from 'react';
import { userConfig } from '../../config/index';
import { MAHATIR_SYSTEM_PROMPT, simulateCommand } from '../../config/chatBrain';
import DraggableWindow from './DraggableWindow';

type Message = {
  role: 'system' | 'user' | 'assistant';
  content: string;
  isCommand?: boolean;
};

interface MacTerminalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PLACEHOLDER_MESSAGES = [
  'Type your question or a command...',
  'ls -la',
  'git status',
  'What are your skills?',
  'python3 --version',
  'Where are you based?',
  'npm run dev',
];

const welcomeMessage = `Welcome to Mahatir's Portfolio Terminal
════════════════════════════════════════
Name : Mahatir Ahmed Tusher
Role : AI Product Developer & ML Engineer
Email: mahatirtusher@gmail.com
Site : mahatirtusher.me

Type a shell command (ls, git, npm, python…) or ask me anything!
────────────────────────────────────────`;

export default function MacTerminal({ isOpen, onClose }: MacTerminalProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: welcomeMessage },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [placeholder, setPlaceholder] = useState('');
  const [currentPlaceholderIndex, setCurrentPlaceholderIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Animated placeholder
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const currentMsg = PLACEHOLDER_MESSAGES[currentPlaceholderIndex];
    const animate = () => {
      if (isDeleting) {
        if (placeholder.length === 0) {
          setIsDeleting(false);
          setCurrentPlaceholderIndex((p) => (p + 1) % PLACEHOLDER_MESSAGES.length);
          timeout = setTimeout(animate, 400);
        } else {
          setPlaceholder((p) => p.slice(0, -1));
          timeout = setTimeout(animate, 60);
        }
      } else {
        if (placeholder.length === currentMsg.length) {
          timeout = setTimeout(() => setIsDeleting(true), 1600);
        } else {
          setPlaceholder(currentMsg.slice(0, placeholder.length + 1));
          timeout = setTimeout(animate, 110);
        }
      }
    };
    timeout = setTimeout(animate, 80);
    return () => clearTimeout(timeout);
  }, [placeholder, isDeleting, currentPlaceholderIndex]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 200);
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userInput = input.trim();
    if (!userInput) return;

    // Save to command history
    setCmdHistory((prev) => [userInput, ...prev.slice(0, 49)]);
    setHistoryIdx(-1);
    setInput('');

    // Add user message
    const userMsg: Message = { role: 'user', content: userInput };
    setMessages((prev) => [...prev, userMsg]);

    // ---- Try simulating as a command first ----
    const simResult = simulateCommand(userInput);
    if (simResult) {
      if (simResult.output === '__CLEAR__') {
        setMessages([{ role: 'assistant', content: welcomeMessage }]);
        return;
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: simResult.output, isCommand: true },
      ]);
      return;
    }

    // ---- Otherwise call LLM ----
    setIsTyping(true);
    try {
      // Build sliding window of last 10 messages (skip system)
      const history = messages
        .filter((m) => m.role !== 'system')
        .slice(-10)
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: 'system', content: MAHATIR_SYSTEM_PROMPT },
            ...history,
            { role: 'user', content: userInput },
          ],
        }),
      });
      if (!response.ok) throw new Error('API error');
      const data = await response.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.message }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: Could not reach the server. Try again or email mahatirtusher@gmail.com` },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const newIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
      setHistoryIdx(newIdx);
      setInput(cmdHistory[newIdx] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const newIdx = Math.max(historyIdx - 1, -1);
      setHistoryIdx(newIdx);
      setInput(newIdx === -1 ? '' : (cmdHistory[newIdx] ?? ''));
    }
  };

  if (!isOpen) return null;

  return (
    <DraggableWindow
      title={`mahatir@portfolio ⸺ zsh`}
      onClose={onClose}
      initialPosition={{
        x: Math.floor(window.innerWidth * 0.1),
        y: Math.floor(window.innerHeight * 0.1),
      }}
      initialSize={{ width: 720, height: 520 }}
      className="bg-black/90 backdrop-blur-sm"
    >
      <div className="p-2 text-gray-200 font-mono text-sm h-full flex flex-col overflow-hidden">
        {/* Messages area */}
        <div
          className="flex-1 overflow-y-auto rounded-lg p-1 space-y-1"
          aria-live="polite"
          aria-atomic="false"
        >
          {messages.map((msg, index) => (
            <div key={index} className="mb-1">
              {msg.role === 'user' ? (
                <div className="flex items-start gap-2">
                  <span className="text-green-400 font-bold select-none">❯</span>
                  <pre className="whitespace-pre-wrap break-words text-white">{msg.content}</pre>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  {!msg.isCommand && (
                    <span className="text-blue-400 font-bold select-none shrink-0">~</span>
                  )}
                  <pre
                    className="whitespace-pre-wrap break-words"
                    style={{ color: msg.isCommand ? '#a8ff78' : '#c9d1d9' }}
                  >
                    {msg.content}
                  </pre>
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-1 ml-5">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="mt-2 border-t border-gray-700 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-green-400 font-bold select-none whitespace-nowrap">
              mahatir@portfolio % 
            </span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent outline-none text-white placeholder-gray-500 font-mono"
              placeholder={placeholder}
              aria-label="Terminal input"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
        </form>
      </div>
    </DraggableWindow>
  );
}

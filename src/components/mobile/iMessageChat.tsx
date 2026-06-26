import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoArrowBack, IoVideocam, IoInformationCircle, IoSend, IoTrash } from 'react-icons/io5';
import { MAHATIR_SYSTEM_PROMPT } from '../../config/chatBrain';

// SYSTEM_PROMPT is now imported from ../../config/chatBrain as MAHATIR_SYSTEM_PROMPT

const DEFAULT_MESSAGE = {
  id: 'default-0',
  role: 'assistant' as const,
  content:
    "Hey! I'm the virtual version of Mahatir Ahmed Tusher. Ask me anything about me or any topic you like, from space, tech, coding, anime, poetry, philosophy, theology, and geopolitics to life itself. We can even just chat or vent. 😊",
  timestamp: new Date(),
};

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatSession {
  id: string;
  messages: Message[];
  updatedAt: number;
}

interface iMessageChatProps {
  isOpen: boolean;
  onClose: () => void;
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-2">
      <img
        src="/me.svg"
        alt="Mahatir"
        className="w-7 h-7 rounded-full object-cover flex-shrink-0 self-end"
        onError={(e) => {
          (e.target as HTMLImageElement).src =
            'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="%23007AFF"/><text x="20" y="26" text-anchor="middle" fill="white" font-size="16" font-family="sans-serif">M</text></svg>';
        }}
      />
      <div
        style={{
          background: '#E9E9EB',
          borderRadius: '18px 18px 18px 4px',
          padding: '10px 14px',
          display: 'flex',
          gap: '4px',
          alignItems: 'center',
        }}
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#8E8E93',
            }}
            animate={{ opacity: [0.4, 1, 0.4], y: [0, -3, 0] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </div>
  );
}

function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export default function iMessageChat({ isOpen, onClose }: iMessageChatProps) {
  const [messages, setMessages] = useState<Message[]>([DEFAULT_MESSAGE]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>(`session-${Date.now()}`);
  const [showMenu, setShowMenu] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('imessage-chats');
      if (saved) {
        const parsed = JSON.parse(saved);
        parsed.forEach((s: any) => {
          s.messages.forEach((m: any) => { m.timestamp = new Date(m.timestamp); });
        });
        setSessions(parsed);
        if (parsed.length > 0) {
          const lastSession = parsed.reduce((a: any, b: any) => a.updatedAt > b.updatedAt ? a : b);
          setCurrentSessionId(lastSession.id);
          setMessages(lastSession.messages);
        }
      }
    } catch(e) {}
  }, []);

  const saveSession = (msgs: Message[]) => {
    setSessions(prev => {
      const existing = prev.find(s => s.id === currentSessionId);
      let newSessions;
      if (existing) {
        newSessions = prev.map(s => s.id === currentSessionId ? { ...s, messages: msgs, updatedAt: Date.now() } : s);
      } else {
        newSessions = [...prev, { id: currentSessionId, messages: msgs, updatedAt: Date.now() }];
      }
      localStorage.setItem('imessage-chats', JSON.stringify(newSessions));
      return newSessions;
    });
  };

  const handleNewChat = () => {
    const newId = `session-${Date.now()}`;
    setCurrentSessionId(newId);
    setMessages([DEFAULT_MESSAGE]);
    setShowMenu(false);
  };

  const handleSelectSession = (id: string) => {
    const s = sessions.find(x => x.id === id);
    if (s) {
      setCurrentSessionId(s.id);
      setMessages(s.messages);
    }
    setShowMenu(false);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSessions = sessions.filter(s => s.id !== id);
    localStorage.setItem('imessage-chats', JSON.stringify(newSessions));
    setSessions(newSessions);
    if (id === currentSessionId) {
      if (newSessions.length > 0) {
        const next = newSessions[0];
        setCurrentSessionId(next.id);
        setMessages(next.messages);
      } else {
        const fresh = `session-${Date.now()}`;
        setCurrentSessionId(fresh);
        setMessages([DEFAULT_MESSAGE]);
      }
    }
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      setTimeout(() => inputRef.current?.focus(), 400);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    saveSession(updatedMessages);
    setInput('');
    setIsLoading(true);

    // Build messages for API — keep last 10 (sliding window for token efficiency)
    const history = updatedMessages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'system', content: MAHATIR_SYSTEM_PROMPT }, ...history],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      };

      const finalMessages = [...updatedMessages, assistantMsg];
      setMessages(finalMessages);
      saveSession(finalMessages);
    } catch (err) {
      const errMsg: Message = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        content: "Hmm, something went wrong on my end. Try again in a moment?",
        timestamp: new Date(),
      };
      const finalMessages = [...updatedMessages, errMsg];
      setMessages(finalMessages);
      saveSession(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10002,
            display: 'flex',
            flexDirection: 'column',
            background: '#FFFFFF',
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
          }}
        >
          {/* ---- Header ---- */}
          <div
            style={{
              paddingTop: 'env(safe-area-inset-top, 44px)',
              background: 'rgba(249,249,249,0.94)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              borderBottom: '0.5px solid rgba(0,0,0,0.12)',
            }}
          >
            {/* Status-bar-height spacer is handled by safe-area */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px 10px',
              }}
            >
              {/* Back */}
              <button
                onClick={onClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  background: 'none',
                  border: 'none',
                  color: '#007AFF',
                  fontSize: 17,
                  cursor: 'pointer',
                  padding: '4px 8px 4px 0',
                  minWidth: 60,
                }}
              >
                <IoArrowBack size={22} />
              </button>

              {/* Center — avatar + name */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                <div style={{ position: 'relative' }}>
                  <img
                    src="/me.svg"
                    alt="Mahatir"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '1.5px solid rgba(0,0,0,0.1)',
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="%23007AFF"/><text x="20" y="26" text-anchor="middle" fill="white" font-size="16" font-family="sans-serif">M</text></svg>';
                    }}
                  />
                  {/* Online indicator */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 1,
                      right: 1,
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: '#34C759',
                      border: '1.5px solid white',
                    }}
                  />
                </div>
                <div style={{ textAlign: 'center', lineHeight: 1.1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: '#000' }}>Mahatir</div>
                  <div style={{ fontSize: 11, color: '#8E8E93' }}>Virtual Version ›</div>
                </div>
              </div>

              {/* Video and Info menu */}
              <div style={{ display: 'flex', gap: 16, minWidth: 60, justifyContent: 'flex-end', position: 'relative' }}>
                <IoVideocam size={22} color="#007AFF" />
                <button onClick={() => setShowMenu(!showMenu)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <IoInformationCircle size={22} color="#007AFF" />
                </button>
                {showMenu && (
                  <div style={{ position: 'absolute', top: 30, right: 0, background: '#fff', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.15)', width: 220, zIndex: 10005, overflow: 'hidden', border: '1px solid #e5e5ea', display: 'flex', flexDirection: 'column' }}>
                    <button onClick={handleNewChat} style={{ width: '100%', padding: '12px 16px', background: '#f2f2f7', border: 'none', borderBottom: '1px solid #e5e5ea', textAlign: 'left', fontWeight: 600, color: '#007AFF', cursor: 'pointer', fontSize: 14 }}>+ New Chat</button>
                    <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                      {sessions.sort((a,b) => b.updatedAt - a.updatedAt).map(s => (
                        <div key={s.id} onClick={() => handleSelectSession(s.id)} style={{ padding: '10px 12px', borderBottom: '1px solid #e5e5ea', cursor: 'pointer', background: s.id === currentSessionId ? '#f2f2f7' : '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, color: '#000', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.messages[s.messages.length - 1]?.content || 'Empty Chat'}</div>
                            <div style={{ fontSize: 10, color: '#8e8e93', marginTop: 2 }}>{new Date(s.updatedAt).toLocaleString()}</div>
                          </div>
                          <button onClick={(e) => handleDeleteSession(s.id, e)} style={{ background: 'none', border: 'none', padding: 4, cursor: 'pointer', flexShrink: 0, borderRadius: 6, color: '#FF3B30' }} title="Delete">
                            <IoTrash size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ---- Messages ---- */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              background: '#FFFFFF',
            }}
          >
            {/* Date header */}
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <span
                style={{
                  fontSize: 11,
                  color: '#8E8E93',
                  fontWeight: 500,
                  letterSpacing: 0.2,
                }}
              >
                Today {formatTime(messages[0]?.timestamp || new Date())}
              </span>
            </div>

            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const showAvatar =
                !isUser &&
                (idx === messages.length - 1 ||
                  messages[idx + 1]?.role === 'user');

              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: isUser ? 'row-reverse' : 'row',
                    alignItems: 'flex-end',
                    gap: 8,
                    marginBottom: 4,
                  }}
                >
                  {/* Avatar for assistant */}
                  {!isUser && (
                    <div style={{ width: 28, flexShrink: 0 }}>
                      {showAvatar ? (
                        <img
                          src="/me.svg"
                          alt="Mahatir"
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            objectFit: 'cover',
                          }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="%23007AFF"/><text x="20" y="26" text-anchor="middle" fill="white" font-size="16" font-family="sans-serif">M</text></svg>';
                          }}
                        />
                      ) : null}
                    </div>
                  )}

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    style={{
                      maxWidth: '72%',
                      padding: '9px 14px',
                      borderRadius: isUser
                        ? '18px 18px 4px 18px'
                        : '18px 18px 18px 4px',
                      background: isUser ? '#007AFF' : '#E9E9EB',
                      color: isUser ? '#FFFFFF' : '#000000',
                      fontSize: 15,
                      lineHeight: 1.4,
                      wordBreak: 'break-word',
                    }}
                  >
                    {msg.content}
                  </motion.div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isLoading && <TypingIndicator />}

            <div ref={bottomRef} />
          </div>

          {/* ---- Input bar ---- */}
          <div
            style={{
              background: 'rgba(249,249,249,0.94)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              borderTop: '0.5px solid rgba(0,0,0,0.12)',
              padding: '10px 12px',
              paddingBottom: 'max(env(safe-area-inset-bottom, 16px), 16px)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {/* Input field */}
              <div
                style={{
                  flex: 1,
                  border: '1px solid #C7C7CC',
                  borderRadius: 20,
                  padding: '8px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  background: '#FFFFFF',
                  minHeight: 36,
                }}
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="iMessage"
                  disabled={isLoading}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    fontSize: 15,
                    background: 'transparent',
                    color: '#000',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Send button */}
              <motion.button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                whileTap={{ scale: 0.9 }}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: input.trim() && !isLoading ? '#007AFF' : '#C7C7CC',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: input.trim() && !isLoading ? 'pointer' : 'default',
                  flexShrink: 0,
                  transition: 'background 0.2s',
                }}
              >
                <IoSend size={16} color="#FFFFFF" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoClose, IoSearch, IoSend, IoAdd, IoEllipsisHorizontal, IoTrash } from 'react-icons/io5';
import { HiPencil } from 'react-icons/hi2';
import { MAHATIR_SYSTEM_PROMPT } from '../../config/chatBrain';

// SYSTEM_PROMPT is shared from chatBrain.ts

const DEFAULT_MESSAGE = {
  id: 'default-0',
  role: 'assistant' as const,
  content: "Hey! I'm the virtual version of Mahatir Ahmed Tusher. Ask me anything about me or any topic you like, from space, tech, coding, anime, poetry, philosophy, theology, and geopolitics to life itself. We can even just chat or vent. 😊",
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
  label: string;
  messages: Message[];
  updatedAt: number;
}

interface DesktopIMessageProps {
  isOpen: boolean;
  onClose: () => void;
}

function TypingDots() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '10px 14px', background: '#E9E9EB', borderRadius: '18px 18px 18px 4px', width: 'fit-content' }}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          style={{ width: 7, height: 7, borderRadius: '50%', background: '#8E8E93' }}
          animate={{ opacity: [0.4, 1, 0.4], y: [0, -3, 0] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

function formatTime(date: Date) {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}
function formatDate(date: Date) {
  const today = new Date();
  const diffDays = Math.floor((today.getTime() - date.getTime()) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function newSession(): ChatSession {
  return {
    id: `session-${Date.now()}`,
    label: 'New Conversation',
    messages: [DEFAULT_MESSAGE],
    updatedAt: Date.now(),
  };
}

export default function DesktopIMessage({ isOpen, onClose }: DesktopIMessageProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([newSession()]);
  const [activeId, setActiveId] = useState(sessions[0].id);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [windowSize, setWindowSize] = useState({ w: 900, h: 600 });
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ mx: 0, my: 0, px: 0, py: 0 });
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Center on open
  useEffect(() => {
    if (isOpen) {
      setPos({
        x: Math.max(0, (window.innerWidth - 900) / 2),
        y: Math.max(0, (window.innerHeight - 620) / 2),
      });
    }
  }, [isOpen]);

  // Load sessions from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('desktop-imessage-chats');
      if (saved) {
        const parsed: ChatSession[] = JSON.parse(saved);
        parsed.forEach(s => s.messages.forEach(m => { m.timestamp = new Date(m.timestamp); }));
        if (parsed.length > 0) {
          setSessions(parsed);
          setActiveId(parsed.reduce((a, b) => a.updatedAt > b.updatedAt ? a : b).id);
        }
      }
    } catch { }
  }, []);

  const saveSessions = useCallback((updated: ChatSession[]) => {
    localStorage.setItem('desktop-imessage-chats', JSON.stringify(updated));
    setSessions(updated);
  }, []);

  const activeSession = sessions.find(s => s.id === activeId) ?? sessions[0];

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [isOpen, activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen, activeId]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', content: text, timestamp: new Date() };
    const updatedMessages = [...activeSession.messages, userMsg];

    const updatedSessions = sessions.map(s =>
      s.id === activeId
        ? { ...s, messages: updatedMessages, label: text.slice(0, 40), updatedAt: Date.now() }
        : s
    );
    saveSessions(updatedSessions);
    setInput('');
    setIsLoading(true);

    const history = updatedMessages.slice(-10).map(m => ({ role: m.role, content: m.content }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'system', content: MAHATIR_SYSTEM_PROMPT }, ...history] }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error');

      const assistantMsg: Message = { id: `a-${Date.now()}`, role: 'assistant', content: data.message, timestamp: new Date() };
      const final = [...updatedMessages, assistantMsg];
      saveSessions(sessions.map(s => s.id === activeId ? { ...s, messages: final, updatedAt: Date.now() } : s));
    } catch {
      const errMsg: Message = { id: `e-${Date.now()}`, role: 'assistant', content: "Hmm, something went wrong. Try again?", timestamp: new Date() };
      const final = [...updatedMessages, errMsg];
      saveSessions(sessions.map(s => s.id === activeId ? { ...s, messages: final, updatedAt: Date.now() } : s));
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    const s = newSession();
    const updated = [s, ...sessions];
    saveSessions(updated);
    setActiveId(s.id);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = sessions.filter(s => s.id !== id);
    saveSessions(updated.length > 0 ? updated : [newSession()]);
    if (id === activeId) {
      const next = updated[0] ?? newSession();
      setActiveId(next.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Drag
  const onMouseDownTitle = (e: React.MouseEvent) => {
    setDragging(true);
    dragStart.current = { mx: e.clientX, my: e.clientY, px: pos.x, py: pos.y };
  };
  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      setPos({
        x: dragStart.current.px + e.clientX - dragStart.current.mx,
        y: dragStart.current.py + e.clientY - dragStart.current.my,
      });
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [dragging]);

  const filteredSessions = searchQuery
    ? sessions.filter(s =>
        s.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.messages.some(m => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : sessions;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 10010 }}
            onClick={onClose}
          />

          {/* Window */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            style={{
              position: 'fixed',
              left: pos.x,
              top: pos.y,
              width: windowSize.w,
              height: windowSize.h,
              zIndex: 10011,
              borderRadius: 12,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 32px 80px rgba(0,0,0,0.5), 0 0 0 0.5px rgba(0,0,0,0.3)',
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
              userSelect: dragging ? 'none' : 'auto',
            }}
          >
            {/* ---- Traffic Lights + Title bar ---- */}
            <div
              onMouseDown={onMouseDownTitle}
              style={{
                height: 44,
                background: 'linear-gradient(to bottom, #f6f6f6, #ebebeb)',
                borderBottom: '1px solid #c8c8c8',
                display: 'flex',
                alignItems: 'center',
                paddingLeft: 14,
                paddingRight: 14,
                cursor: dragging ? 'grabbing' : 'grab',
                flexShrink: 0,
                position: 'relative',
              }}
            >
              {/* Traffic lights */}
              <div style={{ display: 'flex', gap: 8, zIndex: 1 }}>
                <button
                  onClick={(e) => { e.stopPropagation(); onClose(); }}
                  style={{ width: 13, height: 13, borderRadius: '50%', background: '#ff5f57', border: '0.5px solid rgba(0,0,0,0.15)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  onMouseEnter={e => (e.currentTarget.innerHTML = '<svg width="7" height="7" viewBox="0 0 10 10"><line x1="2" y1="2" x2="8" y2="8" stroke="#7a0000" strokeWidth="1.5"/><line x1="8" y1="2" x2="2" y2="8" stroke="#7a0000" strokeWidth="1.5"/></svg>')}
                  onMouseLeave={e => (e.currentTarget.innerHTML = '')}
                />
                <button
                  style={{ width: 13, height: 13, borderRadius: '50%', background: '#febc2e', border: '0.5px solid rgba(0,0,0,0.15)', cursor: 'default' }}
                />
                <button
                  style={{ width: 13, height: 13, borderRadius: '50%', background: '#28c840', border: '0.5px solid rgba(0,0,0,0.15)', cursor: 'default' }}
                />
              </div>
              {/* Title */}
              <div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: 13, fontWeight: 600, color: '#333', pointerEvents: 'none' }}>
                Messages
              </div>
              {/* Compose button */}
              <button
                onClick={(e) => { e.stopPropagation(); handleNewChat(); }}
                style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#007AFF', display: 'flex', alignItems: 'center', padding: '4px', borderRadius: 6, zIndex: 1 }}
                title="New Message"
              >
                <HiPencil size={18} />
              </button>
            </div>

            {/* ---- Body: Sidebar + Chat ---- */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

              {/* ---- Sidebar ---- */}
              <div style={{ width: 240, background: '#f0f0f0', borderRight: '1px solid #d0d0d0', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                {/* Search bar */}
                <div style={{ padding: '10px 10px 8px', background: '#f0f0f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#dcdcdc', borderRadius: 8, padding: '5px 10px' }}>
                    <IoSearch size={13} color="#8e8e93" />
                    <input
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search"
                      style={{ background: 'none', border: 'none', outline: 'none', fontSize: 13, color: '#000', flex: 1, fontFamily: 'inherit' }}
                    />
                  </div>
                </div>

                {/* Conversations list */}
                <div style={{ flex: 1, overflowY: 'auto' }}>
                  {filteredSessions.sort((a, b) => b.updatedAt - a.updatedAt).map(session => {
                    const lastMsg = session.messages[session.messages.length - 1];
                    const isActive = session.id === activeId;
                    return (
                      <div
                        key={session.id}
                        onClick={() => setActiveId(session.id)}
                        className="group"
                        style={{
                          padding: '10px 14px',
                          cursor: 'pointer',
                          background: isActive ? '#007AFF' : 'transparent',
                          borderRadius: 8,
                          margin: '2px 6px',
                          transition: 'background 0.15s',
                          position: 'relative',
                        }}
                        onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(0,0,0,0.06)'; }}
                        onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                      >
                        {/* Avatar + name row */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ position: 'relative', flexShrink: 0 }}>
                            <img
                              src="/me.svg"
                              alt="Mahatir"
                              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', background: '#007AFF' }}
                              onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                            <div style={{ position: 'absolute', bottom: 1, right: 1, width: 9, height: 9, borderRadius: '50%', background: '#34C759', border: '1.5px solid white' }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <span style={{ fontWeight: 600, fontSize: 13, color: isActive ? '#fff' : '#000', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Mahatir</span>
                              <span style={{ fontSize: 11, color: isActive ? 'rgba(255,255,255,0.7)' : '#8e8e93', flexShrink: 0, marginLeft: 4 }}>{formatDate(new Date(session.updatedAt))}</span>
                            </div>
                            <div style={{ fontSize: 12, color: isActive ? 'rgba(255,255,255,0.8)' : '#8e8e93', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1 }}>
                              {lastMsg?.content || 'No messages yet'}
                            </div>
                          </div>
                          {/* Delete button */}
                          <button
                            onClick={(e) => handleDeleteSession(session.id, e)}
                            title="Delete conversation"
                            style={{
                              background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 6,
                              color: isActive ? 'rgba(255,255,255,0.7)' : '#FF3B30',
                              opacity: 0, transition: 'opacity 0.15s', flexShrink: 0,
                            }}
                            onMouseEnter={e => { e.currentTarget.style.opacity = '1'; }}
                            onMouseLeave={e => { e.currentTarget.style.opacity = '0'; }}
                            onFocus={e => { e.currentTarget.style.opacity = '1'; }}
                            onBlur={e => { e.currentTarget.style.opacity = '0'; }}
                          >
                            <IoTrash size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ---- Chat Panel ---- */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#ffffff', overflow: 'hidden' }}>
                {/* Chat header */}
                <div style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '0.5px solid #e0e0e0', background: '#fafafa', position: 'relative', flexShrink: 0 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: 14, color: '#000' }}>Mahatir</span>
                    <span style={{ fontSize: 11, color: '#8e8e93' }}>Virtual Version · Active Now</span>
                  </div>
                  <button style={{ position: 'absolute', right: 14, background: 'none', border: 'none', cursor: 'pointer', color: '#007AFF' }}>
                    <IoEllipsisHorizontal size={20} />
                  </button>
                </div>

                {/* Messages */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {/* Date stamp */}
                  <div style={{ textAlign: 'center', marginBottom: 12 }}>
                    <span style={{ fontSize: 11, color: '#8e8e93', fontWeight: 500 }}>
                      Today {formatTime(activeSession.messages[0]?.timestamp || new Date())}
                    </span>
                  </div>

                  {activeSession.messages.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    const showAvatar = !isUser && (idx === activeSession.messages.length - 1 || activeSession.messages[idx + 1]?.role === 'user');
                    return (
                      <div
                        key={msg.id}
                        style={{ display: 'flex', flexDirection: isUser ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8, marginBottom: 2 }}
                      >
                        {/* Avatar */}
                        {!isUser && (
                          <div style={{ width: 28, flexShrink: 0 }}>
                            {showAvatar && (
                              <img
                                src="/me.svg"
                                alt="Mahatir"
                                style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }}
                                onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                              />
                            )}
                          </div>
                        )}
                        <motion.div
                          initial={{ opacity: 0, scale: 0.92, y: 4 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ duration: 0.15 }}
                          style={{
                            maxWidth: '65%',
                            padding: '8px 13px',
                            borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                            background: isUser ? '#007AFF' : '#E9E9EB',
                            color: isUser ? '#fff' : '#000',
                            fontSize: 14,
                            lineHeight: 1.45,
                            wordBreak: 'break-word',
                          }}
                        >
                          {msg.content}
                        </motion.div>
                        {isUser && (
                          <span style={{ fontSize: 10, color: '#8e8e93', alignSelf: 'flex-end', whiteSpace: 'nowrap', marginBottom: 2 }}>
                            {formatTime(msg.timestamp)}
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {isLoading && (
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                      <div style={{ width: 28, flexShrink: 0 }}>
                        <img src="/me.svg" alt="Mahatir" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                      </div>
                      <TypingDots />
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* ---- Input area ---- */}
                <div style={{ borderTop: '0.5px solid #e0e0e0', padding: '10px 14px', background: '#fafafa', display: 'flex', alignItems: 'flex-end', gap: 10, flexShrink: 0 }}>
                  <div style={{ flex: 1, border: '1px solid #c7c7cc', borderRadius: 18, padding: '7px 14px', background: '#fff', display: 'flex', alignItems: 'flex-end', minHeight: 36, maxHeight: 120, overflow: 'hidden' }}>
                    <textarea
                      ref={inputRef}
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="iMessage"
                      disabled={isLoading}
                      rows={1}
                      style={{
                        flex: 1,
                        border: 'none',
                        outline: 'none',
                        resize: 'none',
                        fontSize: 14,
                        background: 'transparent',
                        color: '#000',
                        fontFamily: 'inherit',
                        lineHeight: 1.45,
                        maxHeight: 100,
                        overflowY: 'auto',
                      }}
                    />
                  </div>
                  <motion.button
                    onClick={sendMessage}
                    disabled={!input.trim() || isLoading}
                    whileTap={{ scale: 0.88 }}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: input.trim() && !isLoading ? '#007AFF' : '#c7c7cc',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: input.trim() && !isLoading ? 'pointer' : 'default',
                      flexShrink: 0,
                      transition: 'background 0.2s',
                    }}
                  >
                    <IoSend size={14} color="#fff" />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

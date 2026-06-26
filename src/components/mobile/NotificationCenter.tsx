import { motion, AnimatePresence } from 'framer-motion';
import CalendarWidget from '../widgets/CalendarWidget';
import WeatherWidget from '../widgets/WeatherWidget';

interface NotificationCenterProps {
  show: boolean;
  onClose: () => void;
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.02 } },
  exit: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
};

const cardVariants = {
  hidden: { x: 64, opacity: 0, scale: 0.97 },
  visible: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 360, damping: 32, mass: 0.8 },
  },
  exit: {
    x: 64,
    opacity: 0,
    scale: 0.96,
    transition: { duration: 0.18, ease: 'easeIn' },
  },
};

const CARD: React.CSSProperties = {
  background: 'rgba(28,28,30,0.75)',
  backdropFilter: 'blur(48px) saturate(190%)',
  WebkitBackdropFilter: 'blur(48px) saturate(190%)',
  border: '0.5px solid rgba(255,255,255,0.13)',
  borderRadius: 16,
};

const WELCOME_NOTIFICATIONS = [
  {
    id: 'welcome',
    title: 'Welcome!',
    message: 'Tap the apps below to explore my portfolio — projects, resume, skills, and more.',
    time: 'Just now',
    icon: '👋',
  },
  {
    id: 'contact',
    title: 'Get in Touch',
    message: 'Use the Contact widget or dock icons to reach me via email, phone, or LinkedIn.',
    time: '1m ago',
    icon: '💌',
  },
];

export default function NotificationCenter({ show, onClose }: NotificationCenterProps) {
  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Backdrop */}
          <motion.div
            key="nc-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9998,
              background: 'rgba(0,0,0,0.3)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
            }}
            onClick={onClose}
          />

          {/* Card column */}
          <motion.div
            key="nc-cards"
            initial={{ y: '-100%', opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-100%', opacity: 0.5 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            style={{
              position: 'fixed',
              top: 0,
              right: 12,
              left: 12,
              width: 'calc(100% - 24px)',
              padding: '48px 0 20px',
              maxHeight: 'calc(100vh - 40px)',
              overflowY: 'auto',
              zIndex: 9999,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <motion.div
              variants={cardVariants}
              style={{
                ...CARD,
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: 'white' }}>
                Notification Center
                <span
                  style={{
                    background: 'var(--accent-red)',
                    color: 'white',
                    borderRadius: 10,
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '1px 6px',
                    marginLeft: 6,
                  }}
                >
                  {WELCOME_NOTIFICATIONS.length}
                </span>
              </span>
            </motion.div>

            {/* Notifications */}
            <motion.div variants={cardVariants} style={{ ...CARD, overflow: 'hidden' }}>
              <div style={{ padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {WELCOME_NOTIFICATIONS.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      background: 'rgba(255,255,255,0.09)',
                      border: '0.5px solid rgba(255,255,255,0.08)',
                      borderRadius: 10,
                      padding: '10px 12px',
                      display: 'flex',
                      gap: 10,
                      alignItems: 'flex-start',
                    }}
                  >
                    <span style={{ fontSize: 24, flexShrink: 0 }}>{n.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 2,
                        }}
                      >
                        <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>
                          {n.title}
                        </span>
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', flexShrink: 0, marginLeft: 6 }}>
                          {n.time}
                        </span>
                      </div>
                      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', margin: 0, lineHeight: 1.4 }}>
                        {n.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Weather */}
            <motion.div variants={cardVariants}>
              <WeatherWidget compact />
            </motion.div>

            {/* Calendar */}
            <motion.div variants={cardVariants}>
              <CalendarWidget compact />
            </motion.div>

            {/* Edit Widgets */}
            <motion.div variants={cardVariants} style={{ display: 'flex', justifyContent: 'center', paddingTop: 2 }}>
              <button
                style={{
                  background: 'rgba(120,120,128,0.32)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  border: 'none',
                  borderRadius: 20,
                  padding: '5px 14px',
                  fontSize: 12,
                  fontWeight: 500,
                  color: 'white',
                  cursor: 'pointer',
                }}
              >
                Edit Widgets
              </button>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

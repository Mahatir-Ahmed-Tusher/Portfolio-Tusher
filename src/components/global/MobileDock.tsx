import { motion } from 'framer-motion';
import { useStore } from '../../stores';
import { LiquidGlassCard } from '../../../components/uilayouts/liquid-glass';

interface MobileDockProps {
  onGitHubClick: () => void;
  onNotesClick: () => void;
  onResumeClick: () => void;
  onTerminalClick: () => void;
  onChatClick: () => void;
}

export default function MobileDock({
  onGitHubClick,
  onNotesClick,
  onResumeClick,
  onTerminalClick,
  onChatClick,
}: MobileDockProps) {
  const { dark } = useStore((s) => ({
    dark: s.dark,
  }));

  const bgClass = dark
    ? 'bg-transparent'
    : 'bg-transparent';

  const dockItems = [
    {
      id: 'finder',
      img: '/img/icons/finder.png',
      label: 'Projects',
      onClick: onGitHubClick,
    },
    {
      id: 'notes',
      img: '/img/icons/notes.png',
      label: 'Notes',
      onClick: onNotesClick,
    },
    {
      id: 'app-store',
      img: '/img/icons/app-store.png',
      label: 'Resume',
      onClick: onResumeClick,
    },
    {
      id: 'imessage',
      img: '/icons/imessage.png',
      label: 'Messages',
      onClick: onChatClick,
    },
  ];

  return (
    <div className="fixed bottom-3 left-0 right-0 flex justify-center z-40 pointer-events-none px-2 w-full">
      <LiquidGlassCard
        draggable={false}
        blurIntensity="xl"
        borderRadius="32px"
        className="pointer-events-auto w-[98%] max-w-[420px] h-[84px] p-0"
      >
        <div className="flex items-center justify-around w-full h-full px-3">
        {dockItems.map((item) => (
          <motion.button
            key={item.id}
            onClick={item.onClick}
            whileTap={{ scale: 0.88 }}
            whileHover={{ scale: 1.15, y: -4 }}
            className="flex flex-col items-center justify-center cursor-pointer focus:outline-none group"
            aria-label={`Open ${item.label}`}
          >
            <img
              src={item.img}
              alt={item.label}
              className="w-[58px] h-[58px] object-cover rounded-[14px] shadow-sm select-none pointer-events-none transition-transform duration-200 group-hover:shadow-lg"
            />
          </motion.button>
        ))}
        </div>
      </LiquidGlassCard>
    </div>
  );
}

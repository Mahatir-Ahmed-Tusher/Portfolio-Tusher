import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MdWifi } from 'react-icons/md';
import { FaGithub, FaLinkedin, FaEnvelope, FaWindowRestore } from 'react-icons/fa';
import {
  IoSearchSharp,
  IoDocumentText,
  IoCodeSlash,
  IoMail,
  IoCall,
  IoHelpCircle,
} from 'react-icons/io5';
import { VscVscode } from 'react-icons/vsc';
import { userConfig } from '../../config/index';
import { useStore } from '../../stores';
import DesktopControlCenter from './DesktopControlCenter';

type MenuItem = {
  label: string;
  icon?: React.ReactNode;
  action?: () => void;
  submenu?: MenuItem[];
};

interface MacToolbarProps {
  onShowTutorial?: () => void;
  onOpenSpotlight?: () => void;
  onOpenMissionControl?: () => void;
  onOpenContact?: () => void;
  onCloseAllWindows?: () => void;
  onShuffleBackground?: () => void;
  onOpenAdmin?: () => void;
  onLockScreen?: () => void;
}

const AppleLogo = () => (
  <svg viewBox="0 0 17 20" width="16" height="16" fill="currentColor" className="opacity-90">
    <path d="M15.03 10.62c-.03-2.65 2.16-3.92 2.26-3.98-1.23-1.8-3.16-2.05-3.84-2.1-1.63-.16-3.18.97-4.01.97-.83 0-2.11-.95-3.48-.92-1.8.03-3.46 1.05-4.39 2.67-1.87 3.24-.48 8.04 1.34 10.66.89 1.28 1.93 2.7 3.32 2.65 1.35-.05 1.86-.87 3.4-.87 1.53 0 2 .87 3.4.84 1.42-.03 2.33-1.28 3.22-2.58 1.02-1.5 1.44-2.95 1.46-3.03-.05-.03-2.8-1.07-2.82-4.28zM12.35 3.33c.73-.89 1.22-2.13 1.08-3.37-1.06.04-2.35.71-3.11 1.6-.66.76-1.24 2.02-1.08 3.23 1.18.09 2.38-.57 3.11-1.46z" />
  </svg>
);

const Battery = ({ dark = true }: { dark?: boolean }) => (
  <div className="flex items-center gap-1.5 opacity-85 hover:opacity-100 transition-opacity">
    <span className="text-[13px] font-medium leading-none">100%</span>
    <div className={`relative w-[26px] h-[14px] rounded-[3px] border flex items-center p-[1px] bg-transparent ${dark ? 'border-white/70' : 'border-black/70'}`}>
      <div className={`h-full w-full rounded-[1.5px] ${dark ? 'bg-white' : 'bg-black'}`} />
      <div className={`absolute -right-[3px] top-[3.5px] w-[2px] h-[5px] rounded-r-[1px] ${dark ? 'bg-white/70' : 'bg-black/70'}`} />
    </div>
  </div>
);

const CCMIcon = ({ size = 15 }: { size?: number }) => (
  <svg viewBox="0 0 29 29" width={size} height={size} fill="currentColor" className="opacity-90">
    <path d="M7.5,13h14a5.5,5.5,0,0,0,0-11H7.5a5.5,5.5,0,0,0,0,11Zm0-9h14a3.5,3.5,0,0,1,0,7H7.5a3.5,3.5,0,0,1,0-7Zm0,6A2.5,2.5,0,1,0,5,7.5,2.5,2.5,0,0,0,7.5,10Zm14,6H7.5a5.5,5.5,0,0,0,0,11h14a5.5,5.5,0,0,0,0-11Zm1.43439,8a2.5,2.5,0,1,1,2.5-2.5A2.5,2.5,0,0,1,22.93439,24Z" />
  </svg>
);

export default function MacToolbar({
  onShowTutorial,
  onOpenSpotlight,
  onOpenMissionControl,
  onOpenContact,
  onCloseAllWindows,
  onShuffleBackground,
  onOpenAdmin,
  onLockScreen,
}: MacToolbarProps) {
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [showSignature, setShowSignature] = useState(false);
  const [showControlCenter, setShowControlCenter] = useState(false);
  
  const dark = useStore((s) => s.dark);

  const menuRef = useRef<HTMLDivElement>(null);
  const controlCenterBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatMacDate = (date: Date) => {
    const weekday = date.toLocaleString('en-US', { weekday: 'short' });
    const month = date.toLocaleString('en-US', { month: 'short' });
    const day = date.getDate();
    const hour = date.toLocaleString('en-US', {
      hour: 'numeric',
      hour12: true,
    });
    const minute = date.getMinutes().toString().padStart(2, '0');
    const period = date.getHours() >= 12 ? 'PM' : 'AM';

    return `${weekday} ${month} ${day} ${hour.replace(/\s?[AP]M/, '')}:${minute} ${period}`;
  };

  const handleVSCodeClick = () => {
    window.location.href = 'vscode:/';
  };

  const handleMenuClick = (menu: string) => {
    setActiveMenu(activeMenu === menu ? null : menu);
  };

  const handleAction = (action?: () => void) => {
    if (action) {
      action();
      setActiveMenu(null);
    }
  };

  const menus: Record<string, MenuItem[]> = {
    File: [
      {
        label: 'Resume (PDF)',
        icon: <IoDocumentText size={16} />,
        action: () => window.open(userConfig.resume.url, '_blank'),
      },
      {
        label: 'Projects (GitHub)',
        icon: <IoCodeSlash size={16} />,
        action: () => window.open(userConfig.social.github, '_blank'),
      },
      {
        label: 'Admin Dashboard',
        icon: <FaWindowRestore size={16} />,
        action: () => (onOpenAdmin ? onOpenAdmin() : (window.location.href = '/admin')),
      },
    ],
    View: [
      {
        label: 'Spotlight Search…',
        icon: <IoSearchSharp size={16} />,
        action: () => onOpenSpotlight?.(),
      },
      {
        label: 'Mission Control',
        icon: <FaWindowRestore size={16} />,
        action: () => onOpenMissionControl?.(),
      },
      {
        label: 'Reset Tutorial',
        icon: <IoHelpCircle size={16} />,
        action: () => onShowTutorial?.(),
      },
    ],
    Window: [
      {
        label: 'Contact…',
        icon: <IoMail size={16} />,
        action: () => onOpenContact?.(),
      },
      {
        label: 'Close All Windows',
        icon: <IoDocumentText size={16} />,
        action: () => onCloseAllWindows?.(),
      },
      {
        label: 'Shuffle Background',
        icon: <IoDocumentText size={16} />,
        action: () => onShuffleBackground?.(),
      },
    ],
    Go: [
      {
        label: 'GitHub',
        icon: <FaGithub size={16} />,
        action: () => window.open(userConfig.social.github, '_blank'),
      },
      {
        label: 'LinkedIn',
        icon: <FaLinkedin size={16} />,
        action: () => window.open(userConfig.social.linkedin, '_blank'),
      },
      {
        label: 'Email',
        icon: <FaEnvelope size={16} />,
        action: () => window.open(`mailto:${userConfig.contact.email}`),
      },
    ],
    Edit: [
      {
        label: 'Copy Email',
        icon: <IoMail size={16} />,
        action: () => {
          navigator.clipboard.writeText(userConfig.contact.email);
          alert('Email copied to clipboard!');
        },
      },
      {
        label: 'Copy Phone',
        icon: <IoCall size={16} />,
        action: () => {
          navigator.clipboard.writeText(userConfig.contact.phone);
          alert('Phone number copied to clipboard!');
        },
      },
    ],
  };

  const appleMenu: MenuItem[] = [
    {
      label: 'About This Mac',
      action: () => {
        alert('macOS Tahoe\nVersion 15.0\nProcessor: Apple M3 Max\nMemory: 32 GB\nUser: Mahatir');
      },
    },
    {
      label: 'System Settings...',
      action: () => onShowTutorial?.(),
    },
    {
      label: '---',
    },
    {
      label: 'Lock Screen',
      action: () => onLockScreen?.(),
    },
    {
      label: 'Sleep',
      action: () => onLockScreen?.(),
    },
    {
      label: 'Restart...',
      action: () => onLockScreen?.(),
    },
    {
      label: 'Shut Down...',
      action: () => onLockScreen?.(),
    },
  ];

  const renderMenu = (menuItems: MenuItem[]) => (
    <div className={`absolute top-full left-0 mt-1.5 menu-box py-1 min-w-[200px] border z-[100] ${dark ? 'border-white/10 bg-black/40 text-white' : 'border-black/10 bg-white/70 text-black shadow-sm'}`} role="menu">
      {menuItems.map((item, index) => {
        if (item.label === '---') {
          return <div key={index} className={`h-px my-1 ${dark ? 'bg-white/10' : 'bg-black/10'}`} />;
        }
        return (
          <div key={index}>
            <button
              onClick={() => handleAction(item.action)}
              role="menuitem"
              className={`w-full px-4 py-1.5 text-left text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${dark ? 'text-white/90 hover:bg-white/10' : 'text-black/90 hover:bg-black/10'}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
            {item.submenu && (
              <div className={`absolute left-full top-0 ml-1 menu-box py-1 min-w-[200px] border ${dark ? 'border-white/10 bg-black/40 text-white' : 'border-black/10 bg-white/70 text-black shadow-sm'}`} role="menu">
                {item.submenu.map((subItem, subIndex) => {
                  if (subItem.label === '---') {
                    return <div key={subIndex} className={`h-px my-1 ${dark ? 'bg-white/10' : 'bg-black/10'}`} />;
                  }
                  return (
                    <button
                      key={subIndex}
                      onClick={() => handleAction(subItem.action)}
                      role="menuitem"
                      className={`w-full px-4 py-1.5 text-left text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${dark ? 'text-white/90 hover:bg-white/10' : 'text-black/90 hover:bg-black/10'}`}
                    >
                      {subItem.icon}
                      <span>{subItem.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <nav
      className={`fixed top-0 left-0 right-0 h-7 px-4 hidden md:flex items-center justify-between text-[13px] z-[999] bg-transparent ${dark ? 'text-white' : 'text-black'}`}
      style={{
        textShadow: dark ? '0 0.5px 2px rgba(0,0,0,0.3)' : '0 0.5px 2px rgba(255,255,255,0.3)',
        fontFamily: 'var(--font-system)',
        fontWeight: 400,
      }}
      role="menubar"
      aria-label="Application menu bar"
    >
      {/* Left side - Apple logo + Menus */}
      <div className="flex items-center space-x-4" ref={menuRef}>
        <div className="relative">
          <button
            className="cursor-pointer hover:text-white/80 transition-colors py-0.5 flex items-center focus:outline-none"
            onClick={() => handleMenuClick('Apple')}
            aria-haspopup="menu"
            aria-expanded={activeMenu === 'Apple'}
            aria-controls="menu-Apple"
            role="menuitem"
          >
            <AppleLogo />
          </button>
          {activeMenu === 'Apple' && <div id="menu-Apple">{renderMenu(appleMenu)}</div>}
        </div>

        <div className="relative">
          <span
            className="font-semibold hover:opacity-80 transition-opacity cursor-pointer"
            onMouseEnter={() => setShowSignature(true)}
            onMouseLeave={() => setShowSignature(false)}
          >
            {userConfig.name}
          </span>
          {showSignature && (
            <div className={`absolute top-full left-0 mt-1.5 menu-box p-3 shadow-xl z-[100] border ${dark ? 'border-white/10 bg-black/40' : 'border-black/10 bg-white/70 shadow-sm'}`}>
              <img
                src="/src/assets/images/me.svg"
                alt="Signature"
                className="w-[100px] h-[100px]"
              />
            </div>
          )}
        </div>

        {Object.entries(menus).map(([menu, items]) => (
          <div key={menu} className="relative">
            <button
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => handleMenuClick(menu)}
              aria-haspopup="menu"
              aria-expanded={activeMenu === menu}
              aria-controls={`menu-${menu}`}
              role="menuitem"
            >
              {menu}
            </button>
            {activeMenu === menu && <div id={`menu-${menu}`}>{renderMenu(items)}</div>}
          </div>
        ))}
      </div>

      {/* Right side - System settings + Date/time */}
      <div className="flex items-center space-x-4">
        <MdWifi size={18} className="opacity-95" />
        <IoSearchSharp
          size={18}
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => onOpenSpotlight?.()}
          title="Search (Ctrl/Cmd+K)"
          role="button"
          aria-label="Open search"
        />

        {/* Control Center Toggle */}
        <div
          ref={controlCenterBtnRef}
          onClick={() => setShowControlCenter(!showControlCenter)}
          className={`cursor-pointer p-0.5 rounded transition-colors ${
            showControlCenter ? (dark ? 'bg-white/10' : 'bg-black/10') : (dark ? 'hover:bg-white/10' : 'hover:bg-black/10')
          }`}
        >
          <CCMIcon size={18} />
        </div>

        {/* Battery */}
        <Battery dark={dark} />

        {/* Date / Time */}
        <span className="cursor-default font-tabular opacity-95">
          {formatMacDate(currentDateTime)}
        </span>
      </div>

      {/* Control Center Dropdown */}
      <AnimatePresence>
        {showControlCenter && (
          <DesktopControlCenter
            onClose={() => setShowControlCenter(false)}
            btnRef={controlCenterBtnRef}
          />
        )}
      </AnimatePresence>
    </nav>
  );
}

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FiGrid, FiFolder, FiFilm, FiImage, FiBookOpen, 
  FiUsers, FiLayers, FiDownload, FiClock, FiSettings,
  FiChevronsLeft, FiChevronsRight
} from 'react-icons/fi';
import { useAppStore, PageId } from '../../store/useAppStore';

const navItems: { id: PageId; label: string; icon: React.FC<any> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: FiGrid },
  { id: 'projects', label: 'Projects', icon: FiFolder },
  { id: 'text-to-video', label: 'Text to Video', icon: FiFilm },
  { id: 'image-to-video', label: 'Image to Video', icon: FiImage },
  { id: 'story-generator', label: 'Story Generator', icon: FiBookOpen },
  { id: 'characters', label: 'Characters', icon: FiUsers },
  { id: 'lora-manager', label: 'LoRA Manager', icon: FiLayers },
  { id: 'outputs', label: 'Outputs', icon: FiDownload },
  { id: 'history', label: 'History', icon: FiClock },
];

export const Sidebar: React.FC = () => {
  const { activePage, setActivePage, sidebarExpanded, toggleSidebar } = useAppStore();

  return (
    <motion.div 
      initial={false}
      animate={{ width: sidebarExpanded ? 260 : 72 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="h-full bg-gradient-to-b from-[rgba(255,255,255,0.03)] to-transparent backdrop-blur-xl border-r border-[rgba(255,255,255,0.08)] flex flex-col pt-4 pb-4 z-10 shrink-0"
    >
      <div className="flex-1 flex flex-col gap-2 px-3 overflow-y-auto scrollbar-thin scrollbar-thumb-[rgba(255,255,255,0.1)]">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            className={`
              relative flex items-center h-12 rounded-xl transition-all duration-300
              ${activePage === item.id 
                ? 'bg-[rgba(124,92,255,0.15)] text-white' 
                : 'text-[rgba(255,255,255,0.5)] hover:bg-[rgba(255,255,255,0.05)] hover:text-[rgba(255,255,255,0.9)]'}
            `}
          >
            {activePage === item.id && (
              <motion.div 
                layoutId="activeNavIndicator"
                className="absolute left-0 w-1 h-8 bg-gradient-to-b from-[var(--color-accent-purple)] to-[var(--color-accent-cyan)] rounded-r-full"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
            <div className="w-12 flex-shrink-0 flex items-center justify-center">
              <item.icon className={`w-5 h-5 ${activePage === item.id ? 'text-[var(--color-accent-cyan)] drop-shadow-[0_0_8px_rgba(0,217,255,0.5)]' : ''}`} />
            </div>
            
            <AnimatePresence>
              {sidebarExpanded && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="font-medium whitespace-nowrap overflow-hidden"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        ))}
      </div>

      <div className="mt-auto px-3 flex flex-col gap-2 pt-4 border-t border-[rgba(255,255,255,0.05)]">
        <button
          onClick={() => setActivePage('settings')}
          className={`
            relative flex items-center h-12 rounded-xl transition-all duration-300
            ${activePage === 'settings'
              ? 'bg-[rgba(124,92,255,0.15)] text-white' 
              : 'text-[rgba(255,255,255,0.5)] hover:bg-[rgba(255,255,255,0.05)] hover:text-[rgba(255,255,255,0.9)]'}
          `}
        >
          <div className="w-12 flex-shrink-0 flex items-center justify-center">
            <FiSettings className="w-5 h-5" />
          </div>
          <AnimatePresence>
            {sidebarExpanded && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="font-medium whitespace-nowrap overflow-hidden"
              >
                Settings
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <button
          onClick={toggleSidebar}
          className="flex items-center h-12 rounded-xl text-[rgba(255,255,255,0.5)] hover:bg-[rgba(255,255,255,0.05)] hover:text-[rgba(255,255,255,0.9)] transition-all duration-300"
        >
          <div className="w-12 flex-shrink-0 flex items-center justify-center">
            {sidebarExpanded ? <FiChevronsLeft className="w-5 h-5" /> : <FiChevronsRight className="w-5 h-5" />}
          </div>
          <AnimatePresence>
            {sidebarExpanded && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="font-medium whitespace-nowrap overflow-hidden"
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.div>
  );
};

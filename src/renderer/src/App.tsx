import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppLayout } from './components/layout';
import { useAppStore } from './store/useAppStore';
import { wsClient } from './services/websocket';

// Pages
import { Dashboard } from './pages/Dashboard';
import { TextToVideo } from './pages/TextToVideo';
import { ImageToVideo } from './pages/ImageToVideo';
import { StoryGenerator } from './pages/StoryGenerator';
import { Characters } from './pages/Characters';
import { Projects } from './pages/Projects';
import { LoraManager } from './pages/LoraManager';
import { Outputs } from './pages/Outputs';
import { History } from './pages/History';
import { Settings } from './pages/Settings';

export const App: React.FC = () => {
  const { activePage } = useAppStore();

  useEffect(() => {
    wsClient.connect();
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard />;
      case 'text-to-video': return <TextToVideo />;
      case 'image-to-video': return <ImageToVideo />;
      case 'story-generator': return <StoryGenerator />;
      case 'characters': return <Characters />;
      case 'projects': return <Projects />;
      case 'lora-manager': return <LoraManager />;
      case 'outputs': return <Outputs />;
      case 'history': return <History />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <AppLayout>
      <AnimatePresence mode="wait">
        <motion.div
          key={activePage}
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25, duration: 0.2 }}
          className="h-full w-full"
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
    </AppLayout>
  );
};

export default App;

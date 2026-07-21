import React from 'react';
import { TitleBar } from './TitleBar';
import { Sidebar } from './Sidebar';
import { RightPanel } from './RightPanel';
import { BottomTimeline } from './BottomTimeline';
import DynamicBackground from '../shared/DynamicBackground';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden text-white font-sans selection:bg-[var(--color-accent-purple)]/50 bg-[#080808] relative">
      <DynamicBackground />
      <TitleBar />
      
      <div className="flex flex-1 overflow-hidden min-h-0 relative z-10">
        <Sidebar />
        
        <main className="flex-1 relative overflow-hidden flex flex-col min-w-0 min-h-0 z-0">
          <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-[rgba(255,255,255,0.15)] relative">
             {children}
          </div>
          <BottomTimeline />
        </main>

        <RightPanel />
      </div>
    </div>
  );
};

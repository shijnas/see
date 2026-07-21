import { create } from 'zustand';

export type PageId = 'dashboard' | 'projects' | 'text-to-video' | 'image-to-video' | 'story-generator' | 'characters' | 'lora-manager' | 'outputs' | 'history' | 'settings';

interface AppState {
  activePage: PageId;
  sidebarExpanded: boolean;
  rightPanelOpen: boolean;
  bottomTimelineOpen: boolean;
  
  setActivePage: (page: PageId) => void;
  setSidebarExpanded: (expanded: boolean) => void;
  toggleSidebar: () => void;
  setRightPanelOpen: (open: boolean) => void;
  toggleRightPanel: () => void;
  setBottomTimelineOpen: (open: boolean) => void;
  toggleBottomTimeline: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  activePage: 'dashboard',
  sidebarExpanded: false,
  rightPanelOpen: true,
  bottomTimelineOpen: false,
  
  setActivePage: (page) => set({ activePage: page }),
  setSidebarExpanded: (expanded) => set({ sidebarExpanded: expanded }),
  toggleSidebar: () => set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
  toggleRightPanel: () => set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
  setBottomTimelineOpen: (open) => set({ bottomTimelineOpen: open }),
  toggleBottomTimeline: () => set((state) => ({ bottomTimelineOpen: !state.bottomTimelineOpen })),
}));

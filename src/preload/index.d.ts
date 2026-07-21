export interface ElectronAPI {
  window: {
    minimize: () => Promise<void>;
    maximize: () => Promise<void>;
    close: () => Promise<void>;
  };
  file: {
    selectImage: () => Promise<string[]>;
    selectVideo: () => Promise<string[]>;
    selectDirectory: () => Promise<string | null>;
    saveDialog: (filters?: Electron.FileFilter[]) => Promise<string | null>;
  };
  shell: {
    openPath: (path: string) => Promise<string>;
    openExternal: (url: string) => Promise<void>;
  };
  app: {
    getVersion: () => Promise<string>;
    getPlatform: () => Promise<string>;
  };
  backend: {
    getStatus: () => Promise<{ running: boolean; port: number; pid?: number }>;
  };
}

declare global {
  interface Window {
    api: ElectronAPI;
  }
}

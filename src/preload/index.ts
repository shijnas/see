import { contextBridge, ipcRenderer } from 'electron';

// Custom APIs for renderer
const api = {
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
  },
  file: {
    selectImage: () => ipcRenderer.invoke('file:select-image'),
    selectVideo: () => ipcRenderer.invoke('file:select-video'),
    selectDirectory: () => ipcRenderer.invoke('file:select-directory'),
    saveDialog: (filters?: Electron.FileFilter[]) => ipcRenderer.invoke('file:save-dialog', filters),
  },
  shell: {
    openPath: (path: string) => ipcRenderer.invoke('shell:open-path', path),
    openExternal: (url: string) => ipcRenderer.invoke('shell:open-external', url),
  },
  app: {
    getVersion: () => ipcRenderer.invoke('app:get-version'),
    getPlatform: () => ipcRenderer.invoke('app:get-platform'),
  },
  backend: {
    getStatus: () => ipcRenderer.invoke('backend:get-status'),
  }
};

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api);
  } catch (error) {
    console.error(error);
  }
} else {
  // @ts-ignore (define in dts)
  window.api = api;
}

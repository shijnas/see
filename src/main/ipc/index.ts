import { ipcMain, dialog, shell, BrowserWindow, app } from 'electron';
import { BackendManager } from '../backend';

/**
 * Registers all IPC handlers for the main process.
 * 
 * @param mainWindow The main application window
 * @param backendManager The backend manager instance
 */
export function registerIpcHandlers(mainWindow: BrowserWindow, backendManager: BackendManager): void {
  // Window controls
  ipcMain.handle('window:minimize', () => {
    mainWindow.minimize();
  });

  ipcMain.handle('window:maximize', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  ipcMain.handle('window:close', () => {
    mainWindow.close();
  });

  // App information
  ipcMain.handle('app:get-version', () => app.getVersion());
  ipcMain.handle('app:get-platform', () => process.platform);

  // File dialogs
  ipcMain.handle('file:select-image', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
      properties: ['openFile', 'multiSelections']
    });
    return canceled ? [] : filePaths;
  });

  ipcMain.handle('file:select-video', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      filters: [{ name: 'Videos', extensions: ['mp4', 'mov', 'webm'] }],
      properties: ['openFile', 'multiSelections']
    });
    return canceled ? [] : filePaths;
  });

  ipcMain.handle('file:select-directory', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory']
    });
    return canceled ? null : (filePaths[0] || null);
  });

  ipcMain.handle('file:save-dialog', async (_, filters) => {
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, { filters });
    return canceled ? null : (filePath || null);
  });

  // Shell operations
  ipcMain.handle('shell:open-path', async (_, path: string) => {
    const errorMessage = await shell.openPath(path);
    if (errorMessage) {
      console.error(`Error opening path: ${errorMessage}`);
    }
    return errorMessage;
  });

  ipcMain.handle('shell:open-external', async (_, url: string) => {
    await shell.openExternal(url);
  });

  // Backend status
  ipcMain.handle('backend:get-status', () => {
    return backendManager.getStatus();
  });
}

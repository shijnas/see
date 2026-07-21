import { spawn, ChildProcess } from 'child_process';
import { app } from 'electron';
import { join } from 'path';
import fs from 'fs';

/**
 * Manages the Python backend process.
 */
export class BackendManager {
  private process: ChildProcess | null = null;
  public port = 8420;
  public isRunning = false;
  private maxRetries = 30;

  /**
   * Starts the backend process and waits for it to become healthy.
   */
  async start(): Promise<void> {
    const isDev = !app.isPackaged;
    const backendDir = isDev 
      ? join(app.getAppPath(), 'backend') 
      : join(process.resourcesPath, 'backend');
    
    console.log(`[Backend] Starting backend in ${backendDir}`);

    // Check if backend is already running on port 8420
    try {
      const checkRes = await fetch(`http://127.0.0.1:${this.port}/health`);
      if (checkRes.ok) {
        console.log('[Backend] Backend already running and healthy on port 8420!');
        this.isRunning = true;
        return;
      }
    } catch (_) {
      // Backend not running, proceed to spawn
    }

    // Kill any stale process on port 8420 if needed
    try {
      const { execSync } = require('child_process');
      if (process.platform === 'win32') {
        execSync(`powershell -Command "Get-NetTCPConnection -LocalPort ${this.port} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"`);
      }
    } catch (_) {
      // Ignore if no process was using the port
    }

    const venvPythonWin = join(backendDir, '.venv', 'Scripts', 'python.exe');
    const venvPythonPosix = join(backendDir, '.venv', 'bin', 'python');
    let pythonBin = 'python';
    if (fs.existsSync(venvPythonWin)) {
      pythonBin = venvPythonWin;
    } else if (fs.existsSync(venvPythonPosix)) {
      pythonBin = venvPythonPosix;
    }

    this.process = spawn(pythonBin, ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', this.port.toString()], {
      cwd: backendDir,
    });

    this.process.stdout?.on('data', (data) => {
      console.log(`[Python] ${data.toString().trim()}`);
    });

    this.process.stderr?.on('data', (data) => {
      console.error(`[Python Error] ${data.toString().trim()}`);
    });

    this.process.on('close', (code) => {
      console.log(`[Backend] Process exited with code ${code}`);
      this.isRunning = false;
      this.process = null;
    });
    
    this.process.on('error', (err) => {
      console.error(`[Backend] Process error:`, err);
      this.isRunning = false;
    });

    await this.waitForHealthCheck();
  }

  /**
   * Polls the backend health endpoint until it responds or max retries are reached.
   */
  private async waitForHealthCheck(): Promise<void> {
    for (let i = 0; i < this.maxRetries; i++) {
      try {
        const response = await fetch(`http://127.0.0.1:${this.port}/health`);
        if (response.ok) {
          console.log('[Backend] Health check passed!');
          this.isRunning = true;
          return;
        }
      } catch (e) {
        // Ignore fetch errors during startup
      }
      console.log(`[Backend] Waiting for health check... (${i + 1}/${this.maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    console.error('[Backend] Failed to start backend after maximum retries.');
  }

  /**
   * Stops the backend process gracefully.
   */
  async stop(): Promise<void> {
    if (!this.process) return;

    return new Promise((resolve) => {
      let timeoutId: NodeJS.Timeout;

      this.process!.on('exit', () => {
        clearTimeout(timeoutId);
        this.process = null;
        this.isRunning = false;
        resolve();
      });

      this.process!.kill('SIGTERM');

      timeoutId = setTimeout(() => {
        if (this.process) {
          console.warn('[Backend] Force killing process');
          this.process.kill('SIGKILL');
        }
      }, 5000);
    });
  }

  /**
   * Gets the current status of the backend.
   */
  getStatus(): { running: boolean; port: number; pid?: number } {
    return {
      running: this.isRunning,
      port: this.port,
      pid: this.process?.pid,
    };
  }
}

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FiSettings, FiFolder, FiCpu, FiHardDrive, FiSave } from 'react-icons/fi';
import { GlassCard, GlassToggle, GlassButton, GlassInput } from '../components/ui';
import { settingsService, SystemInfo } from '../services/settings';

export const Settings: React.FC = () => {
  const [autosave, setAutosave] = useState(true);
  const [hardwareAccel, setHardwareAccel] = useState(true);
  const [vaeTiling, setVaeTiling] = useState(true);
  const [cpuOffload, setCpuOffload] = useState(true);
  const [outputPath, setOutputPath] = useState('c:\\Users\\yshij\\Desktop\\seedance\\backend\\data\\outputs');
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    settingsService.getSystemInfo().then((info) => {
      if (info) setSystemInfo(info);
    }).catch(_ => {});

    settingsService.getSettings().then((settings) => {
      if (settings) {
        if (settings.autosave !== undefined) setAutosave(settings.autosave === 'true');
        if (settings.vae_tiling !== undefined) setVaeTiling(settings.vae_tiling === 'true');
        if (settings.cpu_offload !== undefined) setCpuOffload(settings.cpu_offload === 'true');
        if (settings.output_path) setOutputPath(settings.output_path);
      }
    }).catch(_ => {});
  }, []);

  const handleSaveSettings = async () => {
    try {
      await settingsService.setSetting('autosave', autosave.toString());
      await settingsService.setSetting('vae_tiling', vaeTiling.toString());
      await settingsService.setSetting('cpu_offload', cpuOffload.toString());
      await settingsService.setSetting('output_path', outputPath);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (err) {
      console.error('Failed to save settings:', err);
    }
  };

  const handleBrowseFolder = () => {
    (window as any).api?.file?.selectDirectory?.().then((path: string) => {
      if (path) setOutputPath(path);
    }).catch(() => {});
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-10 max-w-5xl mx-auto flex flex-col gap-8"
    >
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3 text-white tracking-tight">
            <FiSettings className="text-white/80 w-8 h-8" />
            Studio Preferences & System Config
          </h1>
          <p className="text-white/50 text-base mt-1">Configure GPU memory offloading, storage locations, and hardware parameters.</p>
        </div>
        <GlassButton variant="primary" size="lg" leftIcon={<FiSave />} onClick={handleSaveSettings}>
          {savedSuccess ? 'Saved!' : 'Save Preferences'}
        </GlassButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <GlassCard className="p-8 flex flex-col gap-6">
          <h3 className="text-lg font-bold text-white/90 border-b border-white/5 pb-3">GPU & Model Memory Optimization</h3>
          <div className="flex flex-col gap-5">
            <GlassToggle 
              label="CPU Model Offloading" 
              checked={cpuOffload} 
              onChange={() => setCpuOffload(!cpuOffload)} 
            />
            <p className="text-xs text-white/40 -mt-2">Automatically moves model weights between RAM and VRAM to prevent Out-Of-Memory errors on 4GB-8GB GPUs.</p>

            <GlassToggle 
              label="VAE Tiling & Slicing" 
              checked={vaeTiling} 
              onChange={() => setVaeTiling(!vaeTiling)} 
            />
            <p className="text-xs text-white/40 -mt-2">Renders high resolution 4K frames in tiles for maximum VRAM efficiency.</p>

            <GlassToggle 
              label="Hardware Acceleration" 
              checked={hardwareAccel} 
              onChange={() => setHardwareAccel(!hardwareAccel)} 
            />
          </div>
        </GlassCard>

        <GlassCard className="p-8 flex flex-col gap-6">
          <h3 className="text-lg font-bold text-white/90 border-b border-white/5 pb-3">Storage & Output Path</h3>
          <div className="flex flex-col gap-4">
            <GlassInput 
              label="Output Directory"
              value={outputPath}
              onChange={(e) => setOutputPath(e.target.value)}
            />
            <GlassButton variant="secondary" leftIcon={<FiFolder />} onClick={handleBrowseFolder}>
              Browse Custom Folder
            </GlassButton>
          </div>

          {systemInfo && (
            <div className="pt-4 border-t border-white/5 flex flex-col gap-3">
              <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                <FiHardDrive /> System Hardware Overview
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-white/5 rounded-xl flex flex-col gap-1">
                  <span className="text-white/40">CPU Cores</span>
                  <span className="font-bold text-white">{systemInfo.cpu_count} Logical Threads</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl flex flex-col gap-1">
                  <span className="text-white/40">System RAM</span>
                  <span className="font-bold text-white">{systemInfo.ram_used_gb} / {systemInfo.ram_total_gb} GB</span>
                </div>
                <div className="p-3 bg-white/5 rounded-xl flex flex-col gap-1 col-span-2">
                  <span className="text-white/40">Storage Disk Free</span>
                  <span className="font-bold text-[var(--color-accent-cyan)]">{systemInfo.disk_free_gb} GB Available</span>
                </div>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </motion.div>
  );
};

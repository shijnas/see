import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FiUploadCloud, FiImage } from 'react-icons/fi';
import { GlassCard, GlassTextarea, GlassButton, GlassSlider } from '../components/ui';

export const ImageToVideo: React.FC = () => {
  const [dragActive, setDragActive] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-10 max-w-6xl mx-auto flex flex-col gap-8"
    >
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <FiImage className="text-[var(--color-accent-cyan)] w-8 h-8" />
          Image to Video Studio
        </h1>
        <p className="text-white/50 text-base">Bring still artwork, portraits, and concept images to life with realistic AI motion.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Image Upload */}
        <div className="flex flex-col gap-6">
          <GlassCard 
            className={`
              flex-1 border-dashed flex flex-col items-center justify-center p-10 min-h-[380px] transition-all duration-300 rounded-2xl
              ${dragActive ? 'border-[var(--color-accent-cyan)] bg-[rgba(0,217,255,0.08)] shadow-[0_0_30px_rgba(0,217,255,0.2)]' : 'border-white/15 hover:border-white/30'}
            `}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => { e.preventDefault(); setDragActive(false); }}
          >
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 text-[var(--color-accent-cyan)] border border-white/10 shadow-inner">
              <FiUploadCloud className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-white/90 mb-2">Drag & Drop Image Here</h3>
            <p className="text-sm text-white/50 mb-6 text-center px-8 leading-relaxed">
              Supported formats: High-resolution PNG, JPG, WEBP.<br/>Preserves character facial details and environment lighting.
            </p>
            <GlassButton variant="secondary" size="lg" leftIcon={<FiImage />}>
              Browse Local Files
            </GlassButton>
          </GlassCard>
        </div>

        {/* Right Column: Settings */}
        <div className="flex flex-col gap-6">
          <GlassCard className="flex flex-col gap-6 p-8">
            <h3 className="font-bold text-lg text-white/90">Motion Prompt Directive</h3>
            <GlassTextarea 
              placeholder="Describe motion: Gentle wind blowing through hair, camera slowly orbiting subject, soft lighting shifts..."
              rows={3}
            />
            <GlassSlider 
              label="Motion Intensity"
              min={0} max={1} step={0.1}
              value={0.5}
              onChange={() => {}}
            />
          </GlassCard>

          <GlassCard className="flex flex-col gap-6 p-8">
            <h3 className="font-bold text-lg text-white/90">Camera Motion Dynamics</h3>
            <div className="grid grid-cols-3 gap-3">
              {['Pan Left', 'Pan Right', 'Zoom In', 'Zoom Out', 'Tilt Up', 'Tilt Down'].map(dir => (
                <div key={dir} className="p-3 border border-white/10 rounded-xl text-center text-xs font-semibold text-white/70 hover:bg-white/10 hover:border-white/20 cursor-pointer transition-all">
                  {dir}
                </div>
              ))}
            </div>
          </GlassCard>

          <div className="flex justify-end mt-2">
            <GlassButton variant="primary" size="lg" className="w-full h-14 text-lg font-bold shadow-[0_0_30px_rgba(0,217,255,0.4)]">
              Animate Image
            </GlassButton>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

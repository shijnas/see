import React from 'react';

const DynamicBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-10]">
      {/* Dark base */}
      <div className="absolute inset-0 bg-[#080808]"></div>
      
      {/* Animated Gradient Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full opacity-20"
           style={{
             background: 'radial-gradient(circle, rgba(124,92,255,0.4) 0%, rgba(0,0,0,0) 70%)',
             animation: 'auroraMove 15s ease-in-out infinite alternate'
           }}
      />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full opacity-15"
           style={{
             background: 'radial-gradient(circle, rgba(0,217,255,0.3) 0%, rgba(0,0,0,0) 70%)',
             animation: 'auroraMove 20s ease-in-out infinite alternate-reverse',
             animationDelay: '2s'
           }}
      />
      <div className="absolute top-[30%] right-[20%] w-[40vw] h-[40vw] rounded-full opacity-10"
           style={{
             background: 'radial-gradient(circle, rgba(255,82,82,0.2) 0%, rgba(0,0,0,0) 70%)',
             animation: 'auroraMove 25s ease-in-out infinite alternate',
             animationDelay: '5s'
           }}
      />

      {/* Noise Overlay */}
      <div className="absolute inset-0 opacity-[0.03]"
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
             backgroundRepeat: 'repeat'
           }}
      />
    </div>
  );
};

export default DynamicBackground;

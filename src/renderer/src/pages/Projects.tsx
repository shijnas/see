import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FiFolder, FiPlus, FiFilm, FiTrash2 } from 'react-icons/fi';
import { GlassButton, GlassCard, GlassModal, GlassInput, GlassTextarea } from '../components/ui';

interface ProjectItem {
  id: string;
  name: string;
  description: string;
  clipsCount: number;
  updatedAt: string;
}

export const Projects: React.FC = () => {
  const [projects, setProjects] = useState<ProjectItem[]>([
    { id: '1', name: 'Cyberpunk Odyssey', description: 'Futuristic sci-fi film in Neo Tokyo', clipsCount: 8, updatedAt: '2 hours ago' },
    { id: '2', name: 'Nature Symphony', description: '4K nature landscapes and wildlife', clipsCount: 4, updatedAt: '1 day ago' },
  ]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleCreateProject = () => {
    if (!newName.trim()) return;
    const newProj: ProjectItem = {
      id: Date.now().toString(),
      name: newName,
      description: newDesc || 'New AI Video Production',
      clipsCount: 0,
      updatedAt: 'Just now',
    };
    setProjects([newProj, ...projects]);
    setNewName('');
    setNewDesc('');
    setIsModalOpen(false);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProjects(projects.filter(p => p.id !== id));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-10 max-w-7xl mx-auto flex flex-col gap-8"
    >
      <div className="flex justify-between items-center border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3 text-white tracking-tight">
            <FiFolder className="text-[var(--color-accent-cyan)] w-8 h-8" />
            Projects Studio
          </h1>
          <p className="text-white/50 text-base mt-1">Manage and organize your movie productions and video clips.</p>
        </div>
        <GlassButton variant="primary" size="lg" leftIcon={<FiPlus />} onClick={() => setIsModalOpen(true)}>
          Create New Project
        </GlassButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Create Card */}
        <div 
          onClick={() => setIsModalOpen(true)}
          className="h-64 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-white/40 hover:text-white/90 hover:border-[var(--color-accent-cyan)]/50 hover:bg-[var(--color-accent-cyan)]/5 cursor-pointer transition-all duration-300 group"
        >
          <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <FiPlus className="w-7 h-7 text-[var(--color-accent-cyan)]" />
          </div>
          <span className="font-semibold text-lg">Create New Project</span>
          <span className="text-xs text-white/30 mt-1">Start from scratch or a template</span>
        </div>

        {/* Existing Projects */}
        {projects.map((p) => (
          <GlassCard key={p.id} hoverEffect glowColor="purple" className="h-64 p-6 flex flex-col justify-between cursor-pointer group relative">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-purple)]/20 border border-[var(--color-accent-purple)]/30 flex items-center justify-center text-[var(--color-accent-purple)]">
                  <FiFilm className="w-5 h-5" />
                </div>
                <button 
                  onClick={(e) => handleDelete(p.id, e)} 
                  className="text-white/30 hover:text-[#FF5252] p-2 rounded-lg hover:bg-white/5 transition-colors"
                  title="Delete project"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-bold text-xl text-white/90 mb-1 group-hover:text-[var(--color-accent-cyan)] transition-colors">{p.name}</h3>
              <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">{p.description}</p>
            </div>
            
            <div className="pt-4 border-t border-white/5 flex justify-between items-center text-xs text-white/40">
              <span>{p.clipsCount} Video Clips</span>
              <span>{p.updatedAt}</span>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Creation Modal */}
      <GlassModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Production Project"
      >
        <div className="flex flex-col gap-5 p-2">
          <GlassInput 
            label="Project Title"
            placeholder="e.g. Cyberpunk Odyssey Part 1"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <GlassTextarea 
            label="Project Description"
            placeholder="Outline the creative vision, target resolution, and plot summary..."
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            rows={3}
          />
          <div className="flex justify-end gap-3 mt-4">
            <GlassButton variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</GlassButton>
            <GlassButton variant="primary" onClick={handleCreateProject}>Create Project</GlassButton>
          </div>
        </div>
      </GlassModal>
    </motion.div>
  );
};

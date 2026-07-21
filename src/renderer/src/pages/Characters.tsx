import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FiUsers, FiPlus, FiTrash2, FiImage, FiUploadCloud } from 'react-icons/fi';
import { GlassCard, GlassButton, GlassModal, GlassInput, GlassTextarea } from '../components/ui';
import { characterService, Character } from '../services/characters';

export const Characters: React.FC = () => {
  const [characters, setCharacters] = useState<Character[]>([
    {
      id: '1',
      name: 'Elena Vance',
      description: 'Futuristic detective with glowing blue eyes and dark leather trench coat',
      prompt_template: 'Elena Vance, futuristic detective, cyberpunk street background, cinematic lighting',
      style: 'Cyberpunk',
      voice: 'Alto Cinematic',
      created_at: '2026-07-21',
      updated_at: '2026-07-21',
    },
    {
      id: '2',
      name: 'Captain Marcus',
      description: 'Space explorer with silver armor and determined posture',
      prompt_template: 'Captain Marcus, space commander, sci-fi bridge console background, hyperrealistic',
      style: 'Sci-Fi',
      voice: 'Baritone Deep',
      created_at: '2026-07-21',
      updated_at: '2026-07-21',
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [promptTemplate, setPromptTemplate] = useState('');
  const [style, setStyle] = useState('Cinematic');

  useEffect(() => {
    characterService.listCharacters().then((res) => {
      if (res && res.characters && res.characters.length > 0) {
        setCharacters(res.characters);
      }
    }).catch(err => console.log('Characters load:', err));
  }, []);

  const handleCreateCharacter = async () => {
    if (!name.trim()) return;
    try {
      const res = await characterService.createCharacter({
        name,
        description,
        prompt_template: promptTemplate,
        style,
      });
      if (res && res.character) {
        setCharacters([res.character, ...characters]);
      }
    } catch (_) {
      const newChar: Character = {
        id: Date.now().toString(),
        name,
        description: description || 'AI Character Persona',
        prompt_template: promptTemplate || `${name}, high quality portrait`,
        style: style || 'Cinematic',
        voice: 'Default',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setCharacters([newChar, ...characters]);
    }
    setName('');
    setDescription('');
    setPromptTemplate('');
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await characterService.deleteCharacter(id);
    } catch (_) {}
    setCharacters(characters.filter(c => c.id !== id));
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
            <FiUsers className="text-[var(--color-accent-purple)] w-8 h-8" />
            Character Persona Studio
          </h1>
          <p className="text-white/50 text-base mt-1">Maintain identity consistency across multiple video generations and scenes.</p>
        </div>
        <GlassButton variant="primary" size="lg" leftIcon={<FiPlus />} onClick={() => setIsModalOpen(true)}>
          Create Character Persona
        </GlassButton>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {/* Create Card */}
        <div 
          onClick={() => setIsModalOpen(true)}
          className="aspect-[3/4] border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center p-6 text-white/40 hover:text-white/90 hover:border-[var(--color-accent-purple)]/50 hover:bg-[var(--color-accent-purple)]/5 cursor-pointer transition-all duration-300 group"
        >
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <FiPlus className="w-8 h-8 text-[var(--color-accent-purple)]" />
          </div>
          <span className="font-semibold text-lg text-center">New Character</span>
          <span className="text-xs text-white/30 mt-1 text-center">Reference images & prompt templates</span>
        </div>

        {/* Character Cards */}
        {characters.map((c) => (
          <GlassCard 
            key={c.id} 
            hoverEffect 
            glowColor="purple" 
            onClick={() => setSelectedChar(c)}
            className="aspect-[3/4] p-6 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
          >
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--color-accent-purple)]/30 to-[var(--color-accent-cyan)]/30 border border-white/10 flex items-center justify-center text-white font-bold text-lg">
                  {c.name.charAt(0)}
                </div>
                <button 
                  onClick={(e) => handleDelete(c.id, e)} 
                  className="text-white/30 hover:text-[#FF5252] p-2 rounded-lg hover:bg-white/5 transition-colors"
                  title="Delete character"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-bold text-xl text-white/90 group-hover:text-[var(--color-accent-purple)] transition-colors">{c.name}</h3>
              <p className="text-xs text-white/50 line-clamp-3 leading-relaxed">{c.description}</p>
            </div>

            <div className="pt-4 border-t border-white/5 flex flex-col gap-2">
              <div className="flex justify-between text-xs">
                <span className="text-white/40">Style</span>
                <span className="text-[var(--color-accent-cyan)] font-semibold">{c.style}</span>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Creation Modal */}
      <GlassModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Character Persona"
      >
        <div className="flex flex-col gap-5 p-2">
          <GlassInput 
            label="Character Name"
            placeholder="e.g. Elena Vance"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <GlassTextarea 
            label="Character Description & Facial Features"
            placeholder="Describe age, hairstyle, eye color, clothing style, facial structure..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
          <GlassTextarea 
            label="Prompt Template Prefix"
            placeholder="e.g. Elena Vance, futuristic detective with leather jacket, 8k resolution..."
            value={promptTemplate}
            onChange={(e) => setPromptTemplate(e.target.value)}
            rows={2}
          />
          <div className="flex justify-end gap-3 mt-4">
            <GlassButton variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</GlassButton>
            <GlassButton variant="primary" onClick={handleCreateCharacter}>Save Character</GlassButton>
          </div>
        </div>
      </GlassModal>
    </motion.div>
  );
};

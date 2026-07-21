import { fetchApi } from './api';

export interface CharacterImage {
  id: string;
  character_id: string;
  image_path: string;
  image_type: string;
  label: string;
  sort_order: number;
}

export interface Character {
  id: string;
  name: string;
  description: string;
  prompt_template: string;
  style: string;
  voice: string;
  created_at: string;
  updated_at: string;
  images?: CharacterImage[];
}

export const characterService = {
  listCharacters: () => {
    return fetchApi<{ characters: Character[] }>('/api/characters/');
  },

  createCharacter: (data: { name: string; description?: string; prompt_template?: string; style?: string; voice?: string }) => {
    return fetchApi<{ character: Character }>('/api/characters/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getCharacter: (characterId: string) => {
    return fetchApi<{ character: Character }>(`/api/characters/${characterId}`);
  },

  updateCharacter: (characterId: string, data: Partial<Character>) => {
    return fetchApi<Character>(`/api/characters/${characterId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteCharacter: (characterId: string) => {
    return fetchApi<{ status: string }>(`/api/characters/${characterId}`, {
      method: 'DELETE',
    });
  },

  uploadImage: async (characterId: string, file: File, imageType: string = 'reference', label: string = '') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('image_type', imageType);
    formData.append('label', label);

    const response = await fetch(`http://127.0.0.1:8420/api/characters/${characterId}/images`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Failed to upload character image: ${response.statusText}`);
    }

    return response.json();
  },
};

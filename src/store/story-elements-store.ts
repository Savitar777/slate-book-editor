import { create } from 'zustand';
import type { StoryCharacter, StoryLocation, StoryItem, ChapterElementLink } from '@/domain/types';
import * as storyElementsPersistence from '@/persistence/story-elements';

interface StoryElementsStore {
  // State
  characters: StoryCharacter[];
  locations: StoryLocation[];
  items: StoryItem[];
  chapterLinks: ChapterElementLink[];
  isLoading: boolean;
  error: string | null;

  // Actions - Load
  loadStoryElements: (bookId: string) => Promise<void>;

  // Actions - Characters
  createCharacter: (bookId: string, name: string) => Promise<StoryCharacter>;
  updateCharacter: (character: StoryCharacter) => Promise<void>;
  deleteCharacter: (id: string) => Promise<void>;

  // Actions - Locations
  createLocation: (bookId: string, name: string) => Promise<StoryLocation>;
  updateLocation: (location: StoryLocation) => Promise<void>;
  deleteLocation: (id: string) => Promise<void>;

  // Actions - Items
  createItem: (bookId: string, name: string) => Promise<StoryItem>;
  updateItem: (item: StoryItem) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;

  // Actions - Chapter Links
  linkElementToChapter: (bookId: string, chapterId: string, elementType: ChapterElementLink['elementType'], elementId: string) => Promise<void>;
  unlinkElementFromChapter: (bookId: string, chapterId: string, elementType: ChapterElementLink['elementType'], elementId: string) => Promise<void>;
  getChapterElements: (chapterId: string) => { characters: StoryCharacter[]; locations: StoryLocation[]; items: StoryItem[] };

  // Utility
  clearError: () => void;
}

// Generate a nice color for new elements
const ELEMENT_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280', '#0ea5e9',
];

function getRandomColor(): string {
  return ELEMENT_COLORS[Math.floor(Math.random() * ELEMENT_COLORS.length)];
}

function getLinkId(bookId: string, chapterId: string, elementType: ChapterElementLink['elementType'], elementId: string): string {
  return `${bookId}:${chapterId}:${elementType}:${elementId}`;
}

export const useStoryElementsStore = create<StoryElementsStore>((set, get) => ({
  // Initial state
  characters: [],
  locations: [],
  items: [],
  chapterLinks: [],
  isLoading: false,
  error: null,

  // Load all story elements for a book
  loadStoryElements: async (bookId: string) => {
    set({ isLoading: true, error: null });
    try {
      const [characters, locations, items] = await Promise.all([
        storyElementsPersistence.getCharactersByBook(bookId),
        storyElementsPersistence.getLocationsByBook(bookId),
        storyElementsPersistence.getItemsByBook(bookId),
      ]);
      const chapterLinks = await storyElementsPersistence.getChapterElementLinksByBook(bookId);
      set({ characters, locations, items, chapterLinks, isLoading: false });
    } catch (err) {
      set({ error: 'Failed to load story elements', isLoading: false });
    }
  },

  // Characters
  createCharacter: async (bookId: string, name: string) => {
    const now = new Date().toISOString();
    const character: StoryCharacter = {
      id: crypto.randomUUID(),
      bookId,
      name,
      aliases: [],
      role: 'supporting',
      description: '',
      appearance: '',
      personality: '',
      backstory: '',
      goals: '',
      relationships: [],
      notes: '',
      color: getRandomColor(),
      createdAt: now,
      updatedAt: now,
    };
    await storyElementsPersistence.saveCharacter(character);
    set((state) => ({ characters: [...state.characters, character] }));
    return character;
  },

  updateCharacter: async (character: StoryCharacter) => {
    const updated = { ...character, updatedAt: new Date().toISOString() };
    await storyElementsPersistence.saveCharacter(updated);
    set((state) => ({
      characters: state.characters.map((c) => (c.id === character.id ? updated : c)),
    }));
  },

  deleteCharacter: async (id: string) => {
    const bookId = get().characters.find((c) => c.id === id)?.bookId;
    await storyElementsPersistence.deleteCharacter(id);
    if (bookId) {
      await storyElementsPersistence.deleteChapterElementLinksByElement(bookId, 'character', id);
    }
    set((state) => ({
      characters: state.characters.filter((c) => c.id !== id),
      chapterLinks: state.chapterLinks.filter((l) => !(l.elementType === 'character' && l.elementId === id)),
    }));
  },

  // Locations
  createLocation: async (bookId: string, name: string) => {
    const now = new Date().toISOString();
    const location: StoryLocation = {
      id: crypto.randomUUID(),
      bookId,
      name,
      type: 'other',
      description: '',
      atmosphere: '',
      significance: '',
      connectedLocations: [],
      notes: '',
      color: getRandomColor(),
      createdAt: now,
      updatedAt: now,
    };
    await storyElementsPersistence.saveLocation(location);
    set((state) => ({ locations: [...state.locations, location] }));
    return location;
  },

  updateLocation: async (location: StoryLocation) => {
    const updated = { ...location, updatedAt: new Date().toISOString() };
    await storyElementsPersistence.saveLocation(updated);
    set((state) => ({
      locations: state.locations.map((l) => (l.id === location.id ? updated : l)),
    }));
  },

  deleteLocation: async (id: string) => {
    const bookId = get().locations.find((l) => l.id === id)?.bookId;
    await storyElementsPersistence.deleteLocation(id);
    if (bookId) {
      await storyElementsPersistence.deleteChapterElementLinksByElement(bookId, 'location', id);
    }
    set((state) => ({
      locations: state.locations.filter((l) => l.id !== id),
      chapterLinks: state.chapterLinks.filter((l) => !(l.elementType === 'location' && l.elementId === id)),
    }));
  },

  // Items
  createItem: async (bookId: string, name: string) => {
    const now = new Date().toISOString();
    const item: StoryItem = {
      id: crypto.randomUUID(),
      bookId,
      name,
      type: 'object',
      description: '',
      significance: '',
      notes: '',
      createdAt: now,
      updatedAt: now,
    };
    await storyElementsPersistence.saveItem(item);
    set((state) => ({ items: [...state.items, item] }));
    return item;
  },

  updateItem: async (item: StoryItem) => {
    const updated = { ...item, updatedAt: new Date().toISOString() };
    await storyElementsPersistence.saveItem(updated);
    set((state) => ({
      items: state.items.map((i) => (i.id === item.id ? updated : i)),
    }));
  },

  deleteItem: async (id: string) => {
    const bookId = get().items.find((i) => i.id === id)?.bookId;
    await storyElementsPersistence.deleteItem(id);
    if (bookId) {
      await storyElementsPersistence.deleteChapterElementLinksByElement(bookId, 'item', id);
    }
    set((state) => ({
      items: state.items.filter((i) => i.id !== id),
      chapterLinks: state.chapterLinks.filter((l) => !(l.elementType === 'item' && l.elementId === id)),
    }));
  },

  // Chapter Links - for tracking which elements appear in which chapters
  linkElementToChapter: async (bookId: string, chapterId: string, elementType: ChapterElementLink['elementType'], elementId: string) => {
    const state = get();
    const id = getLinkId(bookId, chapterId, elementType, elementId);
    const exists = state.chapterLinks.some((l) => l.id === id);
    if (exists) return;

    const now = new Date().toISOString();
    const link: ChapterElementLink = {
      id,
      bookId,
      chapterId,
      elementType,
      elementId,
      createdAt: now,
      updatedAt: now,
    };

    await storyElementsPersistence.saveChapterElementLink(link);
    set((s) => ({ chapterLinks: [...s.chapterLinks, link] }));
  },

  unlinkElementFromChapter: async (bookId: string, chapterId: string, elementType: ChapterElementLink['elementType'], elementId: string) => {
    const id = getLinkId(bookId, chapterId, elementType, elementId);
    await storyElementsPersistence.deleteChapterElementLink(id);
    set((state) => ({
      chapterLinks: state.chapterLinks.filter((l) => l.id !== id),
    }));
  },

  getChapterElements: (chapterId: string) => {
    const state = get();
    const links = state.chapterLinks.filter((l) => l.chapterId === chapterId);
    
    const characterIds = links.filter((l) => l.elementType === 'character').map((l) => l.elementId);
    const locationIds = links.filter((l) => l.elementType === 'location').map((l) => l.elementId);
    const itemIds = links.filter((l) => l.elementType === 'item').map((l) => l.elementId);

    return {
      characters: state.characters.filter((c) => characterIds.includes(c.id)),
      locations: state.locations.filter((l) => locationIds.includes(l.id)),
      items: state.items.filter((i) => itemIds.includes(i.id)),
    };
  },

  // Utility
  clearError: () => set({ error: null }),
}));

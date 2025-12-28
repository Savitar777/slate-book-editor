import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { Book, Chapter, Theme, ExportJob, SprintSession, DailyProgress, WritingHabit, ChapterTemplate, StoryCharacter, StoryLocation, StoryItem, ChapterElementLink } from '@/domain/types';
import { BUILT_IN_THEMES } from '@/domain/defaults';

// ---------------------------------------------------------------------------
// IndexedDB Schema
// ---------------------------------------------------------------------------

interface SlateDB extends DBSchema {
  books: {
    key: string;
    value: Book;
    indexes: { 'by-updated': string };
  };
  chapters: {
    key: string;
    value: Chapter;
    indexes: { 'by-book': string };
  };
  themes: {
    key: string;
    value: Theme;
  };
  exportJobs: {
    key: string;
    value: ExportJob;
    indexes: { 'by-book': string };
  };
  sprints: {
    key: string;
    value: SprintSession;
    indexes: { 'by-book': string };
  };
  dailyProgress: {
    key: string;
    value: DailyProgress;
    indexes: { 'by-book-date': [string, string] };
  };
  writingHistory: {
    key: string;
    value: WritingHabit;
    indexes: { 'by-book': string };
  };
  templates: {
    key: string;
    value: ChapterTemplate;
    indexes: { 'by-category': string };
  };
  characters: {
    key: string;
    value: StoryCharacter;
    indexes: { 'by-book': string };
  };
  locations: {
    key: string;
    value: StoryLocation;
    indexes: { 'by-book': string };
  };
  items: {
    key: string;
    value: StoryItem;
    indexes: { 'by-book': string };
  };
  chapterElementLinks: {
    key: string;
    value: ChapterElementLink;
    indexes: { 'by-book': string; 'by-chapter': string };
  };
}

const DB_NAME = 'slate';
const DB_VERSION = 3;

let dbInstance: IDBPDatabase<SlateDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<SlateDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<SlateDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Books store
      if (!db.objectStoreNames.contains('books')) {
        const bookStore = db.createObjectStore('books', { keyPath: 'id' });
        bookStore.createIndex('by-updated', 'updatedAt');
      }

      // Chapters store
      if (!db.objectStoreNames.contains('chapters')) {
        const chapterStore = db.createObjectStore('chapters', { keyPath: 'id' });
        chapterStore.createIndex('by-book', 'bookId');
      }

      // Themes store
      if (!db.objectStoreNames.contains('themes')) {
        db.createObjectStore('themes', { keyPath: 'id' });
      }

      // Export jobs store
      if (!db.objectStoreNames.contains('exportJobs')) {
        const exportStore = db.createObjectStore('exportJobs', { keyPath: 'id' });
        exportStore.createIndex('by-book', 'bookId');
      }

      // Sprints store
      if (!db.objectStoreNames.contains('sprints')) {
        const sprintStore = db.createObjectStore('sprints', { keyPath: 'id' });
        sprintStore.createIndex('by-book', 'bookId');
      }

      // Daily progress store
      if (!db.objectStoreNames.contains('dailyProgress')) {
        const progressStore = db.createObjectStore('dailyProgress', { keyPath: 'id' });
        progressStore.createIndex('by-book-date', ['bookId', 'date']);
      }

      // Writing history store
      if (!db.objectStoreNames.contains('writingHistory')) {
        const historyStore = db.createObjectStore('writingHistory', { keyPath: 'id' });
        historyStore.createIndex('by-book', 'bookId');
      }

      // Templates store
      if (!db.objectStoreNames.contains('templates')) {
        const templateStore = db.createObjectStore('templates', { keyPath: 'id' });
        templateStore.createIndex('by-category', 'category');
      }

      // Characters store
      if (!db.objectStoreNames.contains('characters')) {
        const characterStore = db.createObjectStore('characters', { keyPath: 'id' });
        characterStore.createIndex('by-book', 'bookId');
      }

      // Locations store
      if (!db.objectStoreNames.contains('locations')) {
        const locationStore = db.createObjectStore('locations', { keyPath: 'id' });
        locationStore.createIndex('by-book', 'bookId');
      }

      // Items store
      if (!db.objectStoreNames.contains('items')) {
        const itemStore = db.createObjectStore('items', { keyPath: 'id' });
        itemStore.createIndex('by-book', 'bookId');
      }

      // Chapter-element links store
      if (!db.objectStoreNames.contains('chapterElementLinks')) {
        const linkStore = db.createObjectStore('chapterElementLinks', { keyPath: 'id' });
        linkStore.createIndex('by-book', 'bookId');
        linkStore.createIndex('by-chapter', 'chapterId');
      }
    },
  });

  // Seed built-in themes if not present
  await seedBuiltInThemes(dbInstance);

  return dbInstance;
}

async function seedBuiltInThemes(db: IDBPDatabase<SlateDB>): Promise<void> {
  const tx = db.transaction('themes', 'readwrite');
  for (const theme of BUILT_IN_THEMES) {
    const existing = await tx.store.get(theme.id);
    if (!existing) {
      await tx.store.put(theme);
    }
  }
  await tx.done;
}

export async function closeDB(): Promise<void> {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

import { v4 as uuid } from 'uuid';
import type {
  Book,
  Chapter,
  BlockDoc,
  ChapterOptions,
  GoalSettings,
  Theme,
} from './types';

// ---------------------------------------------------------------------------
// Default Factories
// ---------------------------------------------------------------------------

export function createDefaultGoals(): GoalSettings {
  return {
    dailyWordTarget: 1000,
    manuscriptWordTarget: 50000,
    trackingEnabled: true,
    writingDays: [1, 2, 3, 4, 5], // Monday-Friday by default
  };
}

export function createDefaultChapterOptions(): ChapterOptions {
  return {
    hideTitle: false,
    hideFromToc: false,
    startOnNewPage: true,
  };
}

export function createEmptyBlockDoc(): BlockDoc {
  return {
    type: 'doc',
    blocks: [
      {
        type: 'paragraph',
        spans: [{ text: '' }],
      },
    ],
  };
}

export function createNewBook(title: string = 'Untitled Manuscript'): Book {
  const now = new Date().toISOString();
  return {
    id: uuid(),
    title,
    chapterOrder: [],
    themeId: 'classic-serif', // default theme
    goals: createDefaultGoals(),
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  };
}

export function createNewChapter(
  bookId: string,
  title: string = 'Untitled Chapter'
): Chapter {
  const now = new Date().toISOString();
  return {
    id: uuid(),
    bookId,
    title,
    options: createDefaultChapterOptions(),
    doc: createEmptyBlockDoc(),
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  };
}

// ---------------------------------------------------------------------------
// Built-in Theme Presets
// ---------------------------------------------------------------------------

export const BUILT_IN_THEMES: Theme[] = [
  {
    id: 'classic-serif',
    name: 'Classic Serif',
    isBuiltIn: true,
    typography: {
      bodyFont: { family: 'Merriweather', source: 'google' },
      fontSizePx: 16,
      lineHeight: 1.7,
    },
    paragraph: {
      mode: 'indent',
      indentEm: 1.5,
      spaceAfterEm: 0,
    },
    headings: {
      h2Scale: 1.75,
      h3Scale: 1.5,
      h4Scale: 1.25,
      h5Scale: 1.1,
      h6Scale: 1,
    },
    sceneBreak: {
      text: '* * *',
      spaceAboveEm: 1.5,
      spaceBelowEm: 1.5,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    schemaVersion: 1,
  },
  {
    id: 'modern-clean',
    name: 'Modern Clean',
    isBuiltIn: true,
    typography: {
      bodyFont: { family: 'Inter', source: 'google' },
      fontSizePx: 16,
      lineHeight: 1.6,
    },
    paragraph: {
      mode: 'spacing',
      indentEm: 0,
      spaceAfterEm: 1,
    },
    headings: {
      h2Scale: 2,
      h3Scale: 1.6,
      h4Scale: 1.3,
      h5Scale: 1.15,
      h6Scale: 1,
    },
    sceneBreak: {
      text: '—',
      spaceAboveEm: 2,
      spaceBelowEm: 2,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    schemaVersion: 1,
  },
  {
    id: 'literary-elegance',
    name: 'Literary Elegance',
    isBuiltIn: true,
    typography: {
      bodyFont: { family: 'Crimson Text', source: 'google' },
      fontSizePx: 17,
      lineHeight: 1.75,
    },
    paragraph: {
      mode: 'indent',
      indentEm: 2,
      spaceAfterEm: 0,
    },
    headings: {
      h2Scale: 1.6,
      h3Scale: 1.4,
      h4Scale: 1.2,
      h5Scale: 1.1,
      h6Scale: 1,
    },
    sceneBreak: {
      text: '❦',
      spaceAboveEm: 1.5,
      spaceBelowEm: 1.5,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    schemaVersion: 1,
  },
  {
    id: 'minimal-sans',
    name: 'Minimal Sans',
    isBuiltIn: true,
    typography: {
      bodyFont: { family: 'Source Sans Pro', source: 'google' },
      fontSizePx: 15,
      lineHeight: 1.65,
    },
    paragraph: {
      mode: 'spacing',
      indentEm: 0,
      spaceAfterEm: 0.75,
    },
    headings: {
      h2Scale: 1.8,
      h3Scale: 1.5,
      h4Scale: 1.25,
      h5Scale: 1.1,
      h6Scale: 1,
    },
    sceneBreak: {
      text: '○',
      spaceAboveEm: 1.25,
      spaceBelowEm: 1.25,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    schemaVersion: 1,
  },
  {
    id: 'typewriter',
    name: 'Typewriter',
    isBuiltIn: true,
    typography: {
      bodyFont: { family: 'Courier Prime', source: 'google' },
      fontSizePx: 14,
      lineHeight: 1.8,
    },
    paragraph: {
      mode: 'indent',
      indentEm: 2,
      spaceAfterEm: 0,
    },
    headings: {
      h2Scale: 1.4,
      h3Scale: 1.25,
      h4Scale: 1.15,
      h5Scale: 1.05,
      h6Scale: 1,
    },
    sceneBreak: {
      text: '# # #',
      spaceAboveEm: 2,
      spaceBelowEm: 2,
    },
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    schemaVersion: 1,
  },
];

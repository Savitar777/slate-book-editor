/**
 * Plotting & Story Architecture Types
 */

// ---------------------------------------------------------------------------
// Plotline - A narrative thread that runs through the story
// ---------------------------------------------------------------------------

export interface Plotline {
  id: string;
  bookId: string;
  name: string;
  description: string;
  color: string;
  type: PlotlineType;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type PlotlineType = 
  | 'main'        // Primary story arc
  | 'subplot'     // Secondary storyline
  | 'character'   // Character development arc
  | 'romance'     // Romantic subplot
  | 'mystery'     // Mystery/reveal thread
  | 'theme'       // Thematic throughline
  | 'custom';

// ---------------------------------------------------------------------------
// Scene Card - A single scene or beat in the story
// ---------------------------------------------------------------------------

export interface SceneCard {
  id: string;
  bookId: string;
  plotlineId?: string;      // Optional link to plotline
  chapterId?: string;       // Optional link to chapter
  title: string;
  summary: string;
  content?: string;         // Optional detailed content
  type: SceneType;
  status: SceneStatus;
  color?: string;
  tags: string[];
  characters: string[];     // Character IDs involved
  locations: string[];      // Location IDs
  position: {
    act: number;            // 1, 2, or 3 for three-act structure
    sequence: number;       // Order within timeline
  };
  wordCountTarget?: number;
  emotionalTone?: EmotionalTone;
  conflictLevel?: 1 | 2 | 3 | 4 | 5;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type SceneType = 
  | 'scene'
  | 'sequel'
  | 'action'
  | 'dialogue'
  | 'exposition'
  | 'flashback'
  | 'dream'
  | 'montage'
  | 'transition';

export type SceneStatus = 
  | 'idea'
  | 'outlined'
  | 'drafting'
  | 'revised'
  | 'complete';

export type EmotionalTone =
  | 'tense'
  | 'exciting'
  | 'romantic'
  | 'sad'
  | 'hopeful'
  | 'mysterious'
  | 'humorous'
  | 'peaceful'
  | 'fearful'
  | 'angry'
  | 'neutral';

// ---------------------------------------------------------------------------
// Story Beat - A key moment in a plot structure
// ---------------------------------------------------------------------------

export interface StoryBeat {
  id: string;
  bookId: string;
  templateBeatId?: string;  // Reference to template beat if using a template
  name: string;
  description: string;
  targetPercentage: number; // Where in story this should occur (0-100)
  actualChapterId?: string;
  actualSceneId?: string;
  isComplete: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Plot Template - Pre-defined story structures
// ---------------------------------------------------------------------------

export interface PlotTemplate {
  id: string;
  name: string;
  description: string;
  category: PlotTemplateCategory;
  origin: string;           // Who created this structure
  beats: PlotTemplateBeat[];
  tags: string[];
  isBuiltIn: boolean;
}

export type PlotTemplateCategory =
  | 'classic'           // Traditional structures
  | 'genre'             // Genre-specific
  | 'character'         // Character-focused
  | 'experimental'      // Non-traditional
  | 'screenplay'        // Film/TV focused
  | 'short-form';       // Short stories

export interface PlotTemplateBeat {
  id: string;
  name: string;
  description: string;
  act: number;
  targetPercentage: number;
  isRequired: boolean;
  tips: string[];
  examples?: string[];
}

// ---------------------------------------------------------------------------
// Scene Template - Pre-defined scene structures
// ---------------------------------------------------------------------------

export interface SceneTemplate {
  id: string;
  name: string;
  description: string;
  category: SceneTemplateCategory;
  structure: SceneTemplateSection[];
  tags: string[];
  wordCountEstimate: number;
  isBuiltIn: boolean;
}

export type SceneTemplateCategory =
  | 'opening'
  | 'conflict'
  | 'revelation'
  | 'action'
  | 'dialogue'
  | 'romance'
  | 'climax'
  | 'resolution'
  | 'transition';

export interface SceneTemplateSection {
  name: string;
  description: string;
  placeholder: string;
  wordCountTarget: number;
}

// ---------------------------------------------------------------------------
// Timeline View Settings
// ---------------------------------------------------------------------------

export interface TimelineSettings {
  viewMode: 'timeline' | 'board' | 'outline' | 'grid';
  groupBy: 'act' | 'plotline' | 'chapter' | 'status' | 'none';
  showCompleted: boolean;
  showWordCounts: boolean;
  colorBy: 'plotline' | 'status' | 'type' | 'custom';
  zoomLevel: number;
}

export const DEFAULT_TIMELINE_SETTINGS: TimelineSettings = {
  viewMode: 'board',
  groupBy: 'act',
  showCompleted: true,
  showWordCounts: true,
  colorBy: 'plotline',
  zoomLevel: 100,
};

// ---------------------------------------------------------------------------
// Color Palette for Plotlines
// ---------------------------------------------------------------------------

export const PLOTLINE_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#14b8a6', // teal
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#6b7280', // gray
  '#0ea5e9', // sky
  '#a855f7', // purple
  '#f43f5e', // rose
];

export const STATUS_COLORS: Record<SceneStatus, string> = {
  idea: '#94a3b8',
  outlined: '#60a5fa',
  drafting: '#fbbf24',
  revised: '#a78bfa',
  complete: '#34d399',
};

export const EMOTIONAL_TONE_ICONS: Record<EmotionalTone, string> = {
  tense: '😰',
  exciting: '🔥',
  romantic: '❤️',
  sad: '😢',
  hopeful: '🌟',
  mysterious: '🔮',
  humorous: '😄',
  peaceful: '☮️',
  fearful: '😱',
  angry: '😠',
  neutral: '😐',
};

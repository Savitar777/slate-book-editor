// ============================================================================
// SLATE - Core Domain Types
// ============================================================================

// ---------------------------------------------------------------------------
// Identity & Versioning
// ---------------------------------------------------------------------------

export interface BaseEntity {
  id: string;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  schemaVersion: number;
}

// ---------------------------------------------------------------------------
// Book (Manuscript)
// ---------------------------------------------------------------------------

export interface Book extends BaseEntity {
  title: string;
  author?: string;
  description?: string;
  genre?: string;
  coverUrl?: string; // URL to cover image
  chapterOrder: string[]; // ordered chapter IDs
  themeId: string;
  goals: GoalSettings;
}

export interface GoalSettings {
  dailyWordTarget: number;
  manuscriptWordTarget: number;
  trackingEnabled: boolean;
  deadline?: string; // ISO 8601 date
  writingDays: number[]; // 0=Sunday, 1=Monday, etc.
}

export interface WritingHabit {
  id: string;
  bookId: string;
  date: string; // YYYY-MM-DD
  wordsWritten: number;
  goalMet: boolean;
  minutesWritten: number;
}

// ---------------------------------------------------------------------------
// Chapter
// ---------------------------------------------------------------------------

export type ChapterType = 'chapter' | 'title-page' | 'copyright' | 'dedication' | 'prologue' | 'epilogue' | 'toc';

export interface Chapter extends BaseEntity {
  bookId: string;
  title: string;
  subtitle?: string;
  options: ChapterOptions;
  doc: BlockDoc;
  chapterType?: ChapterType; // undefined or 'chapter' = regular chapter
}

export interface ChapterOptions {
  hideTitle: boolean;
  hideFromToc: boolean;
  startOnNewPage: boolean;
}

// ---------------------------------------------------------------------------
// Block Document Model (Source of Truth - NOT HTML)
// ---------------------------------------------------------------------------

export interface BlockDoc {
  type: 'doc';
  blocks: Block[];
}

export type Block =
  | ParagraphBlock
  | HeadingBlock
  | SceneBreakBlock
  | ImageBlock;

export type TextAlignment = 'left' | 'center' | 'right';

export interface ParagraphBlock {
  type: 'paragraph';
  spans: InlineSpan[];
  align?: TextAlignment;
}

export interface HeadingBlock {
  type: 'heading';
  level: 2 | 3 | 4 | 5 | 6;
  spans: InlineSpan[];
  align?: TextAlignment;
}

export interface SceneBreakBlock {
  type: 'sceneBreak';
}

export interface ImageBlock {
  type: 'image';
  src: string;
  alt?: string;
  caption?: string;
}

// ---------------------------------------------------------------------------
// Inline Model (text + marks)
// ---------------------------------------------------------------------------

export interface InlineSpan {
  text: string;
  marks?: InlineMarks;
}

export interface InlineMarks {
  bold?: boolean;
  italic?: boolean;
  linkHref?: string;
}

// ---------------------------------------------------------------------------
// Theme (Style Kit)
// ---------------------------------------------------------------------------

export interface Theme extends BaseEntity {
  name: string;
  isBuiltIn: boolean;
  typography: ThemeTypography;
  paragraph: ThemeParagraph;
  headings: ThemeHeadings;
  sceneBreak: ThemeSceneBreak;
}

export interface ThemeTypography {
  bodyFont: FontSpec;
  fontSizePx: number;
  lineHeight: number;
}

export interface FontSpec {
  family: string;
  source: 'system' | 'google';
}

export interface ThemeParagraph {
  mode: 'indent' | 'spacing';
  indentEm: number;
  spaceAfterEm: number;
}

export interface ThemeHeadings {
  h2Scale: number;
  h3Scale: number;
  h4Scale: number;
  h5Scale: number;
  h6Scale: number;
}

export interface ThemeSceneBreak {
  text: string; // e.g. "* * *" or "❦"
  spaceAboveEm: number;
  spaceBelowEm: number;
}

// ---------------------------------------------------------------------------
// Export Job
// ---------------------------------------------------------------------------

export interface ExportJob extends BaseEntity {
  bookId: string;
  format: 'epub' | 'pdf';
  status: 'idle' | 'running' | 'success' | 'error';
  startedAt?: string;
  finishedAt?: string;
  resultFileName?: string;
  errorMessage?: string;
  inputsHash: string; // for determinism auditing
}

// ---------------------------------------------------------------------------
// Writing Tools
// ---------------------------------------------------------------------------

export interface SprintSession {
  id: string;
  bookId: string;
  startedAt: string;
  endedAt?: string;
  durationMinutes: number;
  wordsAtStart: number;
  wordsAtEnd?: number;
}

export interface DailyProgress {
  date: string; // YYYY-MM-DD
  bookId: string;
  wordsWritten: number;
}

// ---------------------------------------------------------------------------
// Chapter/Scene Templates
// ---------------------------------------------------------------------------

export type TemplateCategory = 'chapter' | 'scene' | 'opening' | 'ending' | 'dialogue' | 'action' | 'description';

export type TemplateFormat = 'fiction' | 'non-fiction' | 'screenplay' | 'general';

export interface ChapterTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  format: TemplateFormat; // Writing format: fiction, non-fiction, screenplay, or general
  content: string; // Plain text template with placeholders like {{CHARACTER}}, {{LOCATION}}
  tags: string[];
  isBuiltIn: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Story Elements Database (Characters & Locations)
// ---------------------------------------------------------------------------

export interface StoryCharacter {
  id: string;
  bookId: string;
  name: string;
  aliases: string[];
  role: 'protagonist' | 'antagonist' | 'supporting' | 'minor' | 'mentioned';
  description: string;
  appearance: string;
  personality: string;
  backstory: string;
  goals: string;
  relationships: CharacterRelationship[];
  notes: string;
  imageUrl?: string;
  color: string; // For visual identification in UI
  createdAt: string;
  updatedAt: string;
}

export interface CharacterRelationship {
  characterId: string;
  relationshipType: string; // e.g., "friend", "enemy", "sibling", "lover"
  description: string;
}

export interface StoryLocation {
  id: string;
  bookId: string;
  name: string;
  type: 'city' | 'building' | 'room' | 'outdoor' | 'fictional' | 'other';
  description: string;
  atmosphere: string;
  significance: string;
  connectedLocations: string[]; // IDs of connected locations
  notes: string;
  imageUrl?: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoryItem {
  id: string;
  bookId: string;
  name: string;
  type: 'object' | 'weapon' | 'artifact' | 'document' | 'vehicle' | 'other';
  description: string;
  significance: string;
  currentLocation?: string; // Location ID
  currentOwner?: string; // Character ID
  notes: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

 export interface ChapterElementLink {
   id: string;
   bookId: string;
   chapterId: string;
   elementType: 'character' | 'location' | 'item';
   elementId: string;
   createdAt: string;
   updatedAt: string;
 }

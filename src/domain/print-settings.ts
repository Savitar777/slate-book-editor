/**
 * Print Layout Settings Types
 */

export interface TrimSize {
  id: string;
  name: string;
  width: number;  // in inches
  height: number; // in inches
  description: string;
}

export interface PageMargins {
  top: number;    // in inches
  bottom: number;
  inner: number;  // gutter side
  outer: number;
}

export interface PageNumberingOptions {
  enabled: boolean;
  position: 'top' | 'bottom';
  alignment: 'left' | 'center' | 'right' | 'outside' | 'inside';
  startPage: number;
  format: 'numeric' | 'roman' | 'roman-lower';
  showOnFirstPage: boolean;
  prefix?: string;
  suffix?: string;
}

export interface HeaderFooterOptions {
  enabled: boolean;
  position: 'header' | 'footer';
  leftContent: 'none' | 'title' | 'author' | 'chapter' | 'custom';
  centerContent: 'none' | 'title' | 'author' | 'chapter' | 'custom';
  rightContent: 'none' | 'title' | 'author' | 'chapter' | 'custom';
  customLeftText?: string;
  customCenterText?: string;
  customRightText?: string;
  alternateOddEven: boolean;
}

export interface ChapterOrnament {
  id: string;
  name: string;
  symbol: string;
  category: 'classic' | 'modern' | 'decorative' | 'minimal';
}

export interface OrnamentSettings {
  enabled: boolean;
  chapterStart: string;  // ornament id
  chapterEnd: string;    // ornament id
  sceneBreak: string;    // ornament id or text
  useCustomSceneBreak: boolean;
  customSceneBreakText: string;
}

export interface PrintLayoutSettings {
  trimSize: string;        // TrimSize id
  customWidth?: number;
  customHeight?: number;
  margins: PageMargins;
  pageNumbering: PageNumberingOptions;
  headerFooter: HeaderFooterOptions;
  ornaments: OrnamentSettings;
  bleed: number;          // in inches, typically 0.125
  mirrorMargins: boolean; // for book binding
}

// Common trim sizes for books
export const TRIM_SIZES: TrimSize[] = [
  { id: '5x8', name: '5" × 8"', width: 5, height: 8, description: 'Digest / Trade paperback' },
  { id: '5.25x8', name: '5.25" × 8"', width: 5.25, height: 8, description: 'Digest' },
  { id: '5.5x8.5', name: '5.5" × 8.5"', width: 5.5, height: 8.5, description: 'US Trade' },
  { id: '6x9', name: '6" × 9"', width: 6, height: 9, description: 'US Trade (most popular)' },
  { id: '7x10', name: '7" × 10"', width: 7, height: 10, description: 'Executive / Textbook' },
  { id: '8x10', name: '8" × 10"', width: 8, height: 10, description: 'Large format' },
  { id: '8.5x11', name: '8.5" × 11"', width: 8.5, height: 11, description: 'US Letter' },
  { id: 'a5', name: 'A5', width: 5.83, height: 8.27, description: 'International standard' },
  { id: 'a4', name: 'A4', width: 8.27, height: 11.69, description: 'International standard' },
  { id: 'pocket', name: '4.25" × 6.87"', width: 4.25, height: 6.87, description: 'Mass market paperback' },
  { id: 'royal', name: '6.14" × 9.21"', width: 6.14, height: 9.21, description: 'Royal (UK)' },
  { id: 'custom', name: 'Custom Size', width: 6, height: 9, description: 'Define your own dimensions' },
];

// Chapter ornaments collection
export const CHAPTER_ORNAMENTS: ChapterOrnament[] = [
  // Classic
  { id: 'fleuron', name: 'Fleuron', symbol: '❧', category: 'classic' },
  { id: 'hedera', name: 'Hedera', symbol: '❦', category: 'classic' },
  { id: 'aldus', name: 'Aldus Leaf', symbol: '❡', category: 'classic' },
  { id: 'floral', name: 'Floral Heart', symbol: '❥', category: 'classic' },
  { id: 'vine', name: 'Vine', symbol: '✿', category: 'classic' },
  
  // Modern
  { id: 'diamond', name: 'Diamond', symbol: '◆', category: 'modern' },
  { id: 'circle', name: 'Circle', symbol: '●', category: 'modern' },
  { id: 'square', name: 'Square', symbol: '■', category: 'modern' },
  { id: 'star', name: 'Star', symbol: '★', category: 'modern' },
  { id: 'asterisk', name: 'Asterisk', symbol: '✱', category: 'modern' },
  
  // Decorative
  { id: 'flourish1', name: 'Flourish', symbol: '❋', category: 'decorative' },
  { id: 'flourish2', name: 'Snowflake', symbol: '❄', category: 'decorative' },
  { id: 'dagger', name: 'Dagger', symbol: '†', category: 'decorative' },
  { id: 'double-dagger', name: 'Double Dagger', symbol: '‡', category: 'decorative' },
  { id: 'cross', name: 'Cross', symbol: '✚', category: 'decorative' },
  
  // Minimal
  { id: 'em-dash', name: 'Em Dash', symbol: '—', category: 'minimal' },
  { id: 'asterisks', name: 'Asterisks', symbol: '* * *', category: 'minimal' },
  { id: 'dots', name: 'Dots', symbol: '• • •', category: 'minimal' },
  { id: 'tilde', name: 'Tilde', symbol: '~', category: 'minimal' },
  { id: 'none', name: 'None', symbol: '', category: 'minimal' },
];

// Default print layout settings
export const DEFAULT_PRINT_SETTINGS: PrintLayoutSettings = {
  trimSize: '6x9',
  margins: {
    top: 0.75,
    bottom: 0.75,
    inner: 0.875,  // gutter
    outer: 0.625,
  },
  pageNumbering: {
    enabled: true,
    position: 'bottom',
    alignment: 'outside',
    startPage: 1,
    format: 'numeric',
    showOnFirstPage: false,
  },
  headerFooter: {
    enabled: true,
    position: 'header',
    leftContent: 'author',
    centerContent: 'none',
    rightContent: 'title',
    alternateOddEven: true,
  },
  ornaments: {
    enabled: true,
    chapterStart: 'hedera',
    chapterEnd: 'none',
    sceneBreak: 'asterisks',
    useCustomSceneBreak: false,
    customSceneBreakText: '* * *',
  },
  bleed: 0,
  mirrorMargins: true,
};

// Helper to get trim size by id
export function getTrimSize(id: string): TrimSize {
  return TRIM_SIZES.find(t => t.id === id) || TRIM_SIZES.find(t => t.id === '6x9')!;
}

// Helper to get ornament by id
export function getOrnament(id: string): ChapterOrnament | undefined {
  return CHAPTER_ORNAMENTS.find(o => o.id === id);
}

// Convert page number to roman numerals
export function toRomanNumeral(num: number, lowercase: boolean = false): string {
  const romanNumerals: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
  ];
  
  let result = '';
  for (const [value, numeral] of romanNumerals) {
    while (num >= value) {
      result += numeral;
      num -= value;
    }
  }
  
  return lowercase ? result.toLowerCase() : result;
}

// Format page number according to settings
export function formatPageNumber(page: number, settings: PageNumberingOptions): string {
  const { format, prefix = '', suffix = '' } = settings;
  
  let formatted: string;
  switch (format) {
    case 'roman':
      formatted = toRomanNumeral(page);
      break;
    case 'roman-lower':
      formatted = toRomanNumeral(page, true);
      break;
    default:
      formatted = page.toString();
  }
  
  return `${prefix}${formatted}${suffix}`;
}

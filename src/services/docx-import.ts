import type { Block, BlockDoc, ParagraphBlock, HeadingBlock } from '@/domain/types';

export interface ImportedChapter {
  title: string;
  content: BlockDoc;
}

export interface DocxImportResult {
  chapters: ImportedChapter[];
  detectedHeadings: number;
}

// Common chapter heading patterns
const CHAPTER_PATTERNS = [
  /^chapter\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|\w+)[\s:\.\-]*/i,
  /^part\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|\w+)[\s:\.\-]*/i,
  /^prologue[\s:\.\-]*/i,
  /^epilogue[\s:\.\-]*/i,
  /^introduction[\s:\.\-]*/i,
  /^preface[\s:\.\-]*/i,
  /^foreword[\s:\.\-]*/i,
  /^afterword[\s:\.\-]*/i,
  /^act\s+(\d+|one|two|three|four|five|\w+)[\s:\.\-]*/i,
  /^scene\s+(\d+|\w+)[\s:\.\-]*/i,
];

function isChapterHeading(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length > 100) return false;
  
  return CHAPTER_PATTERNS.some(pattern => pattern.test(trimmed));
}

function extractChapterTitle(text: string): string {
  const trimmed = text.trim();
  
  // Try to extract title after chapter number
  for (const pattern of CHAPTER_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match) {
      const afterMatch = trimmed.slice(match[0].length).trim();
      if (afterMatch) {
        return afterMatch;
      }
      // Return the chapter marker itself as title
      return trimmed;
    }
  }
  
  return trimmed;
}

function createParagraphBlock(text: string): ParagraphBlock {
  return {
    type: 'paragraph',
    spans: [{ text: text.trim() }],
  };
}

function createHeadingBlock(text: string, level: 2 | 3 | 4 | 5 | 6 = 2): HeadingBlock {
  return {
    type: 'heading',
    level,
    spans: [{ text: text.trim() }],
  };
}

interface MammothMessage {
  type: 'warning' | 'error';
  message: string;
}

interface MammothResult {
  value: string;
  messages: MammothMessage[];
}

interface MammothOptions {
  arrayBuffer: ArrayBuffer;
  styleMap?: string[];
}

/**
 * Import a DOCX file and detect chapter headings to split into chapters
 */
export async function importDocxWithChapterDetection(file: File): Promise<DocxImportResult> {
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  
  // First, get the HTML to preserve structure
  const htmlResult: MammothResult = await mammoth.convertToHtml({ 
    arrayBuffer,
    styleMap: [
      "p[style-name='Heading 1'] => h1:fresh",
      "p[style-name='Heading 2'] => h2:fresh",
      "p[style-name='Heading 3'] => h3:fresh",
      "p[style-name='Title'] => h1.title:fresh",
      "p[style-name='Subtitle'] => p.subtitle:fresh",
    ],
  } as MammothOptions);
  
  const html = htmlResult.value;
  
  // Parse the HTML
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  
  const chapters: ImportedChapter[] = [];
  let currentChapter: ImportedChapter | null = null;
  let currentBlocks: Block[] = [];
  let detectedHeadings = 0;
  
  const finishCurrentChapter = () => {
    if (currentChapter) {
      currentChapter.content = {
        type: 'doc',
        blocks: currentBlocks.length > 0 ? currentBlocks : [createParagraphBlock('')],
      };
      chapters.push(currentChapter);
    }
  };
  
  const startNewChapter = (title: string) => {
    finishCurrentChapter();
    currentChapter = {
      title,
      content: { type: 'doc', blocks: [] },
    };
    currentBlocks = [];
    detectedHeadings++;
  };
  
  // Process all elements
  const body = doc.body;
  const elements = body.querySelectorAll('h1, h2, h3, h4, h5, h6, p');
  
  for (const element of elements) {
    const tagName = element.tagName.toLowerCase();
    const text = element.textContent?.trim() || '';
    
    if (!text) continue;
    
    // Check if this is a heading element that could be a chapter title
    if (tagName.match(/^h[1-3]$/)) {
      // H1, H2, or H3 - likely a chapter heading
      if (isChapterHeading(text) || tagName === 'h1') {
        const title = extractChapterTitle(text);
        startNewChapter(title || `Chapter ${chapters.length + 1}`);
        continue;
      }
    }
    
    // Check if paragraph text looks like a chapter heading
    if (tagName === 'p' && isChapterHeading(text)) {
      const title = extractChapterTitle(text);
      startNewChapter(title || `Chapter ${chapters.length + 1}`);
      continue;
    }
    
    // If no chapter started yet, create a default one
    if (!currentChapter) {
      currentChapter = {
        title: file.name.replace(/\.[^.]+$/, '') || 'Imported Chapter',
        content: { type: 'doc', blocks: [] },
      };
    }
    
    // Add content to current chapter
    if (tagName.match(/^h[2-6]$/)) {
      const level = parseInt(tagName[1]) as 2 | 3 | 4 | 5 | 6;
      currentBlocks.push(createHeadingBlock(text, Math.max(2, level) as 2 | 3 | 4 | 5 | 6));
    } else {
      // Check for bold/italic in the paragraph
      const spans = extractSpansFromElement(element);
      currentBlocks.push({
        type: 'paragraph',
        spans: spans.length > 0 ? spans : [{ text }],
      });
    }
  }
  
  // Finish the last chapter
  finishCurrentChapter();
  
  // If no chapters were created, create one with all content
  if (chapters.length === 0) {
    const rawText = await mammoth.extractRawText({ arrayBuffer });
    chapters.push({
      title: file.name.replace(/\.[^.]+$/, '') || 'Imported Chapter',
      content: plainTextToBlockDoc(rawText.value),
    });
  }
  
  return { chapters, detectedHeadings };
}

function extractSpansFromElement(element: Element): { text: string; marks?: { bold?: boolean; italic?: boolean } }[] {
  const spans: { text: string; marks?: { bold?: boolean; italic?: boolean } }[] = [];
  
  const processNode = (node: Node, inheritedMarks: { bold?: boolean; italic?: boolean } = {}) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      if (text) {
        const hasMarks = inheritedMarks.bold || inheritedMarks.italic;
        spans.push({
          text,
          ...(hasMarks ? { marks: { ...inheritedMarks } } : {}),
        });
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      const tagName = el.tagName.toLowerCase();
      
      const newMarks = { ...inheritedMarks };
      if (tagName === 'strong' || tagName === 'b') {
        newMarks.bold = true;
      }
      if (tagName === 'em' || tagName === 'i') {
        newMarks.italic = true;
      }
      
      for (const child of el.childNodes) {
        processNode(child, newMarks);
      }
    }
  };
  
  for (const child of element.childNodes) {
    processNode(child);
  }
  
  // Merge adjacent spans with same marks to reduce fragmentation
  const mergedSpans: typeof spans = [];
  for (const span of spans) {
    const last = mergedSpans[mergedSpans.length - 1];
    if (last && 
        JSON.stringify(last.marks || {}) === JSON.stringify(span.marks || {})) {
      last.text += span.text;
    } else {
      mergedSpans.push(span);
    }
  }
  
  return mergedSpans;
}

function plainTextToBlockDoc(text: string): BlockDoc {
  const lines = text.split(/\r?\n/);
  const blocks: Block[] = [];
  
  let currentParagraph = '';
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    if (!trimmed) {
      // Empty line - finish current paragraph
      if (currentParagraph) {
        blocks.push(createParagraphBlock(currentParagraph));
        currentParagraph = '';
      }
      continue;
    }
    
    // Check for scene break markers
    if (/^[\*\-_]{3,}$/.test(trimmed) || trimmed === '* * *' || trimmed === '***') {
      if (currentParagraph) {
        blocks.push(createParagraphBlock(currentParagraph));
        currentParagraph = '';
      }
      blocks.push({ type: 'sceneBreak' });
      continue;
    }
    
    // Accumulate text
    if (currentParagraph) {
      currentParagraph += ' ' + trimmed;
    } else {
      currentParagraph = trimmed;
    }
  }
  
  // Don't forget the last paragraph
  if (currentParagraph) {
    blocks.push(createParagraphBlock(currentParagraph));
  }
  
  return {
    type: 'doc',
    blocks: blocks.length > 0 ? blocks : [createParagraphBlock('')],
  };
}

/**
 * Import plain text with chapter detection
 */
export function importTextWithChapterDetection(text: string, fileName: string): DocxImportResult {
  const lines = text.split(/\r?\n/);
  const chapters: ImportedChapter[] = [];
  let currentChapter: ImportedChapter | null = null;
  let currentBlocks: Block[] = [];
  let detectedHeadings = 0;
  let currentParagraph = '';
  
  const finishParagraph = () => {
    if (currentParagraph) {
      currentBlocks.push(createParagraphBlock(currentParagraph));
      currentParagraph = '';
    }
  };
  
  const finishCurrentChapter = () => {
    finishParagraph();
    if (currentChapter) {
      currentChapter.content = {
        type: 'doc',
        blocks: currentBlocks.length > 0 ? currentBlocks : [createParagraphBlock('')],
      };
      chapters.push(currentChapter);
    }
  };
  
  const startNewChapter = (title: string) => {
    finishCurrentChapter();
    currentChapter = {
      title,
      content: { type: 'doc', blocks: [] },
    };
    currentBlocks = [];
    detectedHeadings++;
  };
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Check for chapter heading
    if (trimmed && isChapterHeading(trimmed)) {
      // Check if previous/next lines are empty (indicating it's a standalone heading)
      const prevEmpty = i === 0 || !lines[i - 1]?.trim();
      const nextEmpty = i === lines.length - 1 || !lines[i + 1]?.trim();
      
      if (prevEmpty || nextEmpty) {
        const title = extractChapterTitle(trimmed);
        startNewChapter(title || `Chapter ${chapters.length + 1}`);
        continue;
      }
    }
    
    // If no chapter started yet, create a default one
    if (!currentChapter) {
      currentChapter = {
        title: fileName.replace(/\.[^.]+$/, '') || 'Imported Chapter',
        content: { type: 'doc', blocks: [] },
      };
    }
    
    if (!trimmed) {
      finishParagraph();
      continue;
    }
    
    // Check for scene break markers
    if (/^[\*\-_]{3,}$/.test(trimmed) || trimmed === '* * *' || trimmed === '***') {
      finishParagraph();
      currentBlocks.push({ type: 'sceneBreak' });
      continue;
    }
    
    // Accumulate text
    if (currentParagraph) {
      currentParagraph += ' ' + trimmed;
    } else {
      currentParagraph = trimmed;
    }
  }
  
  finishCurrentChapter();
  
  // If no chapters were created, create one with all content
  if (chapters.length === 0) {
    chapters.push({
      title: fileName.replace(/\.[^.]+$/, '') || 'Imported Chapter',
      content: plainTextToBlockDoc(text),
    });
  }
  
  return { chapters, detectedHeadings };
}

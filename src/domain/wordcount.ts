import type { BlockDoc, Block, InlineSpan } from './types';

// Simple cache for word counts to avoid recalculating unchanged documents
const wordCountCache = new WeakMap<BlockDoc, number>();

/**
 * Counts words in a BlockDoc.
 * Only counts text content (paragraphs and headings).
 * Uses WeakMap caching for performance optimization.
 */
export function countWordsInDoc(doc: BlockDoc): number {
  // Check cache first
  const cached = wordCountCache.get(doc);
  if (cached !== undefined) {
    return cached;
  }
  
  let total = 0;
  for (const block of doc.blocks) {
    total += countWordsInBlock(block);
  }
  
  // Cache the result
  wordCountCache.set(doc, total);
  return total;
}

function countWordsInBlock(block: Block): number {
  switch (block.type) {
    case 'paragraph':
    case 'heading':
      return countWordsInSpans(block.spans);
    case 'sceneBreak':
      return 0;
    case 'image':
      // Optionally count caption words
      if (block.caption) {
        return countWordsInText(block.caption);
      }
      return 0;
    default:
      return 0;
  }
}

function countWordsInSpans(spans: InlineSpan[]): number {
  let total = 0;
  for (const span of spans) {
    total += countWordsInText(span.text);
  }
  return total;
}

function countWordsInText(text: string): number {
  const trimmed = text.trim();
  if (trimmed.length === 0) return 0;
  // Split on whitespace and filter out empty strings
  const words = trimmed.split(/\s+/).filter((w) => w.length > 0);
  return words.length;
}

/**
 * Calculate reading time in minutes (average 200 wpm)
 */
export function estimateReadingTime(wordCount: number): number {
  return Math.ceil(wordCount / 200);
}

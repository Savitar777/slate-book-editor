import type { BlockDoc, Block, InlineSpan, InlineMarks } from '@/domain/types';
import type { JSONContent } from '@tiptap/core';

/**
 * Convert TipTap JSON to BlockDoc format.
 * This is used when saving content from the editor.
 */
export function tiptapToBlockDoc(tiptapDoc: JSONContent): BlockDoc {
  const blocks: Block[] = [];

  if (tiptapDoc.content) {
    for (const node of tiptapDoc.content) {
      const block = tiptapNodeToBlock(node);
      if (block) {
        blocks.push(block);
      }
    }
  }

  // Ensure at least one empty paragraph
  if (blocks.length === 0) {
    blocks.push({
      type: 'paragraph',
      spans: [{ text: '' }],
    });
  }

  return {
    type: 'doc',
    blocks,
  };
}

function tiptapNodeToBlock(node: JSONContent): Block | null {
  switch (node.type) {
    case 'paragraph':
      const pAlign = node.attrs?.textAlign as 'left' | 'center' | 'right' | undefined;
      return {
        type: 'paragraph',
        spans: contentToSpans(node.content),
        ...(pAlign && pAlign !== 'left' ? { align: pAlign } : {}),
      };

    case 'heading':
      const level = (node.attrs?.level as 2 | 3 | 4 | 5 | 6) || 2;
      const hAlign = node.attrs?.textAlign as 'left' | 'center' | 'right' | undefined;
      return {
        type: 'heading',
        level: Math.max(2, Math.min(6, level)) as 2 | 3 | 4 | 5 | 6,
        spans: contentToSpans(node.content),
        ...(hAlign && hAlign !== 'left' ? { align: hAlign } : {}),
      };

    case 'sceneBreak':
      return {
        type: 'sceneBreak',
      };

    case 'image':
      return {
        type: 'image',
        src: node.attrs?.src || '',
        alt: node.attrs?.alt || undefined,
        caption: node.attrs?.title || undefined,
      };

    default:
      // Skip unknown node types
      return null;
  }
}

function contentToSpans(content?: JSONContent[]): InlineSpan[] {
  if (!content || content.length === 0) {
    return [{ text: '' }];
  }

  const spans: InlineSpan[] = [];

  for (const node of content) {
    if (node.type === 'text' && node.text) {
      const marks = tiptapMarksToMarks(node.marks);
      spans.push({
        text: node.text,
        marks: marks || undefined,
      });
    }
  }

  // Ensure at least one span
  if (spans.length === 0) {
    spans.push({ text: '' });
  }

  return spans;
}

function tiptapMarksToMarks(marks?: JSONContent[]): InlineMarks | null {
  if (!marks || marks.length === 0) return null;

  const result: InlineMarks = {};
  let hasAny = false;

  for (const mark of marks) {
    if (mark.type === 'bold') {
      result.bold = true;
      hasAny = true;
    }
    if (mark.type === 'italic') {
      result.italic = true;
      hasAny = true;
    }
    if (mark.type === 'link' && mark.attrs?.href) {
      result.linkHref = mark.attrs.href;
      hasAny = true;
    }
  }

  return hasAny ? result : null;
}

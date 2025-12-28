import type { BlockDoc, Block, InlineSpan, InlineMarks } from '@/domain/types';
import type { JSONContent } from '@tiptap/core';

/**
 * Convert BlockDoc to TipTap JSON format.
 * This is used to load content into the editor.
 */
export function blockDocToTiptap(doc: BlockDoc): JSONContent {
  return {
    type: 'doc',
    content: doc.blocks.map(blockToTiptapNode),
  };
}

function blockToTiptapNode(block: Block): JSONContent {
  switch (block.type) {
    case 'paragraph':
      return {
        type: 'paragraph',
        attrs: block.align ? { textAlign: block.align } : undefined,
        content: spansToTiptapContent(block.spans),
      };

    case 'heading':
      return {
        type: 'heading',
        attrs: { level: block.level, ...(block.align ? { textAlign: block.align } : {}) },
        content: spansToTiptapContent(block.spans),
      };

    case 'sceneBreak':
      return {
        type: 'sceneBreak',
      };

    case 'image':
      return {
        type: 'image',
        attrs: {
          src: block.src,
          alt: block.alt || '',
          title: block.caption || '',
        },
      };

    default:
      // Fallback for unknown block types
      return {
        type: 'paragraph',
        content: [],
      };
  }
}

function spansToTiptapContent(spans: InlineSpan[]): JSONContent[] {
  if (!spans || spans.length === 0) {
    return [];
  }

  return spans
    .filter((span) => span.text.length > 0)
    .map((span): JSONContent => {
      const node: JSONContent = {
        type: 'text',
        text: span.text,
      };
      const marks = marksToTiptapMarks(span.marks);
      if (marks && marks.length > 0) {
        node.marks = marks;
      }
      return node;
    });
}

function marksToTiptapMarks(marks?: InlineMarks): { type: string; attrs?: Record<string, any> }[] | undefined {
  if (!marks) return undefined;

  const result: { type: string; attrs?: Record<string, any> }[] = [];

  if (marks.bold) {
    result.push({ type: 'bold' });
  }

  if (marks.italic) {
    result.push({ type: 'italic' });
  }

  if (marks.linkHref) {
    result.push({
      type: 'link',
      attrs: { href: marks.linkHref, target: '_blank' },
    });
  }

  return result.length > 0 ? result : undefined;
}

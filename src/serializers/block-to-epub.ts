import type { BlockDoc, Block, InlineSpan, Theme, Chapter } from '@/domain/types';

/**
 * Generate EPUB-compatible XHTML for a chapter.
 * Outputs valid XHTML suitable for EPUB 3.
 */
export function chapterToEpubXhtml(
  chapter: Chapter,
  theme: Theme,
  chapterNumber: number
): string {
  const title = chapter.options.hideTitle ? '' : chapter.title;
  const bodyContent = blockDocToEpubBody(chapter.doc, theme);

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeXml(chapter.title)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css" />
</head>
<body>
  <section epub:type="chapter" id="chapter-${chapterNumber}">
    ${title ? `<h1>${escapeXml(title)}</h1>` : ''}
    ${bodyContent}
  </section>
</body>
</html>`;
}

function blockDocToEpubBody(doc: BlockDoc, theme: Theme): string {
  return doc.blocks.map((block) => blockToEpubXhtml(block, theme)).join('\n    ');
}

function blockToEpubXhtml(block: Block, theme: Theme): string {
  switch (block.type) {
    case 'paragraph':
      return `<p>${spansToXhtml(block.spans)}</p>`;

    case 'heading':
      // In EPUB, we use h2-h6 for sub-headings (h1 reserved for chapter title)
      const level = Math.min(block.level + 1, 6);
      return `<h${level}>${spansToXhtml(block.spans)}</h${level}>`;

    case 'sceneBreak':
      return `<p class="scene-break">${escapeXml(theme.sceneBreak.text)}</p>`;

    case 'image':
      const altAttr = block.alt ? ` alt="${escapeXml(block.alt)}"` : ' alt=""';
      const img = `<img src="${escapeXml(block.src)}"${altAttr} />`;
      if (block.caption) {
        return `<figure>${img}<figcaption>${escapeXml(block.caption)}</figcaption></figure>`;
      }
      return `<figure>${img}</figure>`;

    default:
      return '';
  }
}

function spansToXhtml(spans: InlineSpan[]): string {
  if (!spans || spans.length === 0) return '';
  return spans.map(spanToXhtml).join('');
}

function spanToXhtml(span: InlineSpan): string {
  let content = escapeXml(span.text);

  if (span.marks) {
    if (span.marks.linkHref) {
      content = `<a href="${escapeXml(span.marks.linkHref)}">${content}</a>`;
    }
    if (span.marks.italic) {
      content = `<em>${content}</em>`;
    }
    if (span.marks.bold) {
      content = `<strong>${content}</strong>`;
    }
  }

  return content;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generate EPUB stylesheet based on theme.
 */
export function generateEpubStylesheet(theme: Theme): string {
  const { typography, paragraph, headings, sceneBreak } = theme;

  return `/* Slate EPUB Stylesheet */
@charset "UTF-8";

body {
  font-family: "${typography.bodyFont.family}", serif;
  font-size: ${typography.fontSizePx}px;
  line-height: ${typography.lineHeight};
  margin: 1em;
  padding: 0;
}

h1, h2, h3, h4, h5, h6 {
  font-weight: bold;
  margin: 1em 0 0.5em 0;
  page-break-after: avoid;
}

h1 { font-size: ${typography.fontSizePx * 2}px; text-align: center; margin-bottom: 1em; }
h2 { font-size: ${typography.fontSizePx * headings.h2Scale}px; }
h3 { font-size: ${typography.fontSizePx * headings.h3Scale}px; }
h4 { font-size: ${typography.fontSizePx * headings.h4Scale}px; }
h5 { font-size: ${typography.fontSizePx * headings.h5Scale}px; }
h6 { font-size: ${typography.fontSizePx * headings.h6Scale}px; }

p {
  margin: 0;
  ${paragraph.mode === 'indent' 
    ? `text-indent: ${paragraph.indentEm}em;` 
    : `margin-bottom: ${paragraph.spaceAfterEm}em;`}
}

p.scene-break {
  text-align: center;
  text-indent: 0;
  margin: ${sceneBreak.spaceAboveEm}em 0 ${sceneBreak.spaceBelowEm}em 0;
}

figure {
  margin: 1em 0;
  text-align: center;
}

figure img {
  max-width: 100%;
  height: auto;
}

figcaption {
  font-size: 0.9em;
  font-style: italic;
  margin-top: 0.5em;
}

a {
  color: inherit;
  text-decoration: underline;
}

em { font-style: italic; }
strong { font-weight: bold; }
`;
}

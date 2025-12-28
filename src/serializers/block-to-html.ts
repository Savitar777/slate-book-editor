import type { BlockDoc, Block, InlineSpan, Theme } from '@/domain/types';

/**
 * Convert BlockDoc to HTML for preview/export.
 * Applies theme styling for preview rendering.
 */
export function blockDocToHtml(
  doc: BlockDoc,
  theme: Theme,
  options: { forPrint?: boolean; includeStyles?: boolean } = {}
): string {
  const { forPrint = false, includeStyles = true } = options;

  const bodyHtml = doc.blocks.map((block) => blockToHtml(block, theme)).join('\n');

  if (!includeStyles) {
    return bodyHtml;
  }

  const styles = generateThemeStyles(theme, forPrint);
  
  return `
<div class="slate-content" style="${styles}">
${bodyHtml}
</div>
  `.trim();
}

function blockToHtml(block: Block, theme: Theme): string {
  switch (block.type) {
    case 'paragraph':
      const pAlign = block.align ? `text-align: ${block.align};` : '';
      const pStyle = getParagraphStyle(theme) + pAlign;
      return `<p style="${pStyle}">${spansToHtml(block.spans)}</p>`;

    case 'heading':
      const hAlign = block.align ? `text-align: ${block.align};` : '';
      const hStyle = getHeadingStyle(theme, block.level) + hAlign;
      return `<h${block.level} style="${hStyle}">${spansToHtml(block.spans)}</h${block.level}>`;

    case 'sceneBreak':
      return `<div class="scene-break" style="${getSceneBreakStyle(theme)}">${escapeHtml(theme.sceneBreak.text)}</div>`;

    case 'image':
      const altAttr = block.alt ? ` alt="${escapeHtml(block.alt)}"` : '';
      const img = `<img src="${escapeHtml(block.src)}"${altAttr} style="max-width: 100%; height: auto;" />`;
      if (block.caption) {
        return `<figure>${img}<figcaption>${escapeHtml(block.caption)}</figcaption></figure>`;
      }
      return img;

    default:
      return '';
  }
}

function spansToHtml(spans: InlineSpan[]): string {
  return spans.map(spanToHtml).join('');
}

function spanToHtml(span: InlineSpan): string {
  let html = escapeHtml(span.text);

  if (span.marks) {
    if (span.marks.linkHref) {
      html = `<a href="${escapeHtml(span.marks.linkHref)}">${html}</a>`;
    }
    if (span.marks.italic) {
      html = `<em>${html}</em>`;
    }
    if (span.marks.bold) {
      html = `<strong>${html}</strong>`;
    }
  }

  return html;
}

function generateThemeStyles(theme: Theme, forPrint: boolean): string {
  const { typography } = theme;
  const styles: string[] = [
    `font-family: ${typography.bodyFont.family}, serif`,
    `font-size: ${typography.fontSizePx}px`,
    `line-height: ${typography.lineHeight}`,
  ];

  if (forPrint) {
    styles.push('color: black');
    styles.push('background: white');
  }

  return styles.join('; ');
}

function getParagraphStyle(theme: Theme): string {
  const { paragraph } = theme;
  const styles: string[] = ['margin: 0'];

  if (paragraph.mode === 'indent') {
    styles.push(`text-indent: ${paragraph.indentEm}em`);
  } else {
    styles.push(`margin-bottom: ${paragraph.spaceAfterEm}em`);
  }

  return styles.join('; ');
}

function getHeadingStyle(theme: Theme, level: 2 | 3 | 4 | 5 | 6): string {
  const scaleKey = `h${level}Scale` as keyof typeof theme.headings;
  const scale = theme.headings[scaleKey];
  const fontSize = theme.typography.fontSizePx * scale;

  return `font-size: ${fontSize}px; margin: 1em 0 0.5em 0; font-weight: bold;`;
}

function getSceneBreakStyle(theme: Theme): string {
  const { sceneBreak } = theme;
  return `text-align: center; margin: ${sceneBreak.spaceAboveEm}em 0 ${sceneBreak.spaceBelowEm}em 0;`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

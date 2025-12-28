import type { Book, Chapter, Theme } from '@/domain/types';
import { blockDocToHtml } from '@/serializers/block-to-html';
import {
  PrintLayoutSettings,
  DEFAULT_PRINT_SETTINGS,
  getTrimSize,
  getOrnament,
  formatPageNumber,
} from '@/domain/print-settings';

/**
 * Generate print-ready HTML for PDF export.
 * MVP: Uses browser print dialog. Phase 2 will use Paged.js or headless Chromium.
 */
export function generatePrintHtml(
  book: Book,
  chapters: Chapter[],
  theme: Theme,
  printSettings: PrintLayoutSettings = DEFAULT_PRINT_SETTINGS
): string {
  const { typography, paragraph, headings, sceneBreak } = theme;
  const trimSize = getTrimSize(printSettings.trimSize);
  const width = printSettings.trimSize === 'custom' ? (printSettings.customWidth || 6) : trimSize.width;
  const height = printSettings.trimSize === 'custom' ? (printSettings.customHeight || 9) : trimSize.height;
  const { margins, pageNumbering, ornaments } = printSettings;
  
  // Get ornament symbols
  const chapterStartOrnament = ornaments.enabled ? getOrnament(ornaments.chapterStart)?.symbol || '' : '';
  const sceneBreakOrnament = ornaments.enabled 
    ? (ornaments.useCustomSceneBreak ? ornaments.customSceneBreakText : getOrnament(ornaments.sceneBreak)?.symbol || '* * *')
    : '* * *';

  const chaptersHtml = chapters
    .map((chapter, index) => {
      const showTitle = !chapter.options.hideTitle;
      const startNewPage = chapter.options.startOnNewPage || index === 0;

      let contentHtml = blockDocToHtml(chapter.doc, theme, {
        forPrint: true,
        includeStyles: false,
      });
      
      // Replace scene breaks with ornament
      if (ornaments.enabled) {
        contentHtml = contentHtml.replace(
          /<div class="scene-break">[^<]*<\/div>/g,
          `<div class="scene-break">${escapeHtml(sceneBreakOrnament)}</div>`
        );
      }

      return `
    <section class="chapter${startNewPage ? ' page-break' : ''}" data-chapter="${index + 1}">
      ${ornaments.enabled && chapterStartOrnament ? `<div class="chapter-ornament">${chapterStartOrnament}</div>` : ''}
      ${showTitle ? `<h1 class="chapter-title">${escapeHtml(chapter.title)}</h1>` : ''}
      <div class="chapter-content">
        ${contentHtml}
      </div>
    </section>`;
    })
    .join('\n');

  // Page numbering alignment CSS
  const getPageNumberAlignment = () => {
    switch (pageNumbering.alignment) {
      case 'left': return 'left';
      case 'right': return 'right';
      case 'center': return 'center';
      case 'outside': return 'var(--page-number-align, right)';
      case 'inside': return 'var(--page-number-align-inside, left)';
      default: return 'center';
    }
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(book.title)} - Print Preview</title>
  <style>
    @page {
      size: ${width}in ${height}in;
      margin: ${margins.top}in ${margins.outer}in ${margins.bottom}in ${margins.inner}in;
      
      ${pageNumbering.enabled ? `
      @${pageNumbering.position} {
        content: ${pageNumbering.prefix ? `"${pageNumbering.prefix}"` : ''} counter(page) ${pageNumbering.suffix ? `"${pageNumbering.suffix}"` : ''};
        text-align: ${getPageNumberAlignment()};
        font-size: 10pt;
      }` : ''}
    }
    
    ${printSettings.mirrorMargins ? `
    @page:left {
      margin: ${margins.top}in ${margins.inner}in ${margins.bottom}in ${margins.outer}in;
      --page-number-align: left;
      --page-number-align-inside: right;
    }
    @page:right {
      margin: ${margins.top}in ${margins.outer}in ${margins.bottom}in ${margins.inner}in;
      --page-number-align: right;
      --page-number-align-inside: left;
    }` : ''}
    
    ${!pageNumbering.showOnFirstPage ? `
    @page:first {
      @${pageNumbering.position} {
        content: none;
      }
    }` : ''}

    * {
      box-sizing: border-box;
    }

    body {
      font-family: "${typography.bodyFont.family}", serif;
      font-size: ${typography.fontSizePx}px;
      line-height: ${typography.lineHeight};
      color: black;
      background: white;
      margin: 0;
      padding: 0;
    }

    .chapter {
      break-inside: avoid-page;
    }

    .chapter.page-break {
      break-before: page;
    }

    .chapter-title {
      font-size: ${typography.fontSizePx * 2}px;
      text-align: center;
      margin: 2em 0 1.5em 0;
      font-weight: normal;
    }

    .chapter-content p {
      margin: 0;
      ${paragraph.mode === 'indent' 
        ? `text-indent: ${paragraph.indentEm}em;` 
        : `margin-bottom: ${paragraph.spaceAfterEm}em;`}
    }

    .chapter-content h2 { font-size: ${typography.fontSizePx * headings.h2Scale}px; }
    .chapter-content h3 { font-size: ${typography.fontSizePx * headings.h3Scale}px; }
    .chapter-content h4 { font-size: ${typography.fontSizePx * headings.h4Scale}px; }
    .chapter-content h5 { font-size: ${typography.fontSizePx * headings.h5Scale}px; }
    .chapter-content h6 { font-size: ${typography.fontSizePx * headings.h6Scale}px; }

    .chapter-content h2,
    .chapter-content h3,
    .chapter-content h4,
    .chapter-content h5,
    .chapter-content h6 {
      margin: 1em 0 0.5em 0;
      break-after: avoid;
    }

    .scene-break {
      text-align: center;
      margin: ${sceneBreak.spaceAboveEm}em 0 ${sceneBreak.spaceBelowEm}em 0;
      font-size: 1.2em;
      letter-spacing: 0.3em;
    }
    
    .chapter-ornament {
      text-align: center;
      font-size: 1.5em;
      margin-bottom: 1em;
      color: #666;
    }

    figure {
      margin: 1em 0;
      text-align: center;
      break-inside: avoid;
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
      text-decoration: none;
    }

    @media print {
      .chapter.page-break {
        page-break-before: always;
      }
      
      .chapter:first-child {
        page-break-before: avoid;
      }
    }
    
    /* Running headers - simplified for browser support */
    .running-header {
      display: none;
    }
    
    @media print {
      .running-header {
        display: block;
        position: running(header);
        font-size: 9pt;
        color: #666;
      }
    }
  </style>
</head>
<body>
  <article class="book">
    ${chaptersHtml}
  </article>
</body>
</html>`;
}

/**
 * Open print dialog for PDF export (MVP approach).
 */
export function openPrintDialog(html: string): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to print your book.');
    return;
  }

  printWindow.document.write(html);
  printWindow.document.close();

  // Wait for content to load before triggering print
  printWindow.onload = () => {
    printWindow.print();
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

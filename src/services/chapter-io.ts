import type { Chapter, BlockDoc, Block, ParagraphBlock, InlineSpan } from '@/domain/types';
import { createNewChapter } from '@/domain/defaults';
import { downloadBlob } from './export-epub';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from 'docx';
import JSZip from 'jszip';

/**
 * Export a single chapter as plain text
 */
export function exportChapterAsText(chapter: Chapter): void {
  const text = blockDocToPlainText(chapter.doc, chapter.title);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const filename = `${sanitizeFilename(chapter.title)}.txt`;
  downloadBlob(blob, filename);
}

/**
 * Export a single chapter as JSON (preserves full structure)
 */
export function exportChapterAsJson(chapter: Chapter): void {
  const exportData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    chapter: {
      title: chapter.title,
      options: chapter.options,
      doc: chapter.doc,
    },
  };
  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const filename = `${sanitizeFilename(chapter.title)}.json`;
  downloadBlob(blob, filename);
}

/**
 * Export a single chapter as HTML
 */
export function exportChapterAsHtml(chapter: Chapter): void {
  const html = blockDocToHtml(chapter.doc, chapter.title);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const filename = `${sanitizeFilename(chapter.title)}.html`;
  downloadBlob(blob, filename);
}

/**
 * Export a single chapter as DOCX (Word document)
 */
export async function exportChapterAsDocx(chapter: Chapter): Promise<void> {
  const children: Paragraph[] = [];
  
  // Add title
  children.push(
    new Paragraph({
      text: chapter.title,
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );
  
  // Add content
  for (const block of chapter.doc.blocks) {
    switch (block.type) {
      case 'paragraph':
        children.push(
          new Paragraph({
            children: spansToDocxRuns(block.spans),
            indent: { firstLine: 720 }, // 0.5 inch indent
            spacing: { line: 360 }, // 1.5 line spacing
          })
        );
        break;
      case 'heading':
        const headingLevel = block.level === 2 ? HeadingLevel.HEADING_2 : 
                            block.level === 3 ? HeadingLevel.HEADING_3 : HeadingLevel.HEADING_4;
        children.push(
          new Paragraph({
            children: spansToDocxRuns(block.spans),
            heading: headingLevel,
            spacing: { before: 240, after: 120 },
          })
        );
        break;
      case 'sceneBreak':
        children.push(
          new Paragraph({
            text: '* * *',
            alignment: AlignmentType.CENTER,
            spacing: { before: 400, after: 400 },
          })
        );
        break;
    }
  }
  
  const doc = new Document({
    sections: [{
      properties: {},
      children,
    }],
  });
  
  const blob = await Packer.toBlob(doc);
  const filename = `${sanitizeFilename(chapter.title)}.docx`;
  downloadBlob(blob, filename);
}

/**
 * Export full book as DOCX (Word document)
 */
export async function exportBookAsDocx(
  book: { title: string; author?: string },
  chapters: Chapter[]
): Promise<Blob> {
  const sections: { properties: object; children: Paragraph[] }[] = [];
  
  // Title page section
  const titlePageChildren: Paragraph[] = [
    new Paragraph({
      text: '',
      spacing: { after: 2400 },
    }),
    new Paragraph({
      text: book.title,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),
  ];
  
  if (book.author) {
    titlePageChildren.push(
      new Paragraph({
        text: `by ${book.author}`,
        alignment: AlignmentType.CENTER,
        spacing: { before: 400 },
      })
    );
  }
  
  sections.push({
    properties: {
      page: {
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    children: titlePageChildren,
  });
  
  // Each chapter as a section
  for (const chapter of chapters) {
    const children: Paragraph[] = [];
    
    // Add chapter title (unless hidden)
    if (!chapter.options?.hideTitle) {
      children.push(
        new Paragraph({
          text: chapter.title,
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { before: 1200, after: 600 },
        })
      );
    }
    
    // Add content
    for (const block of chapter.doc.blocks) {
      switch (block.type) {
        case 'paragraph':
          children.push(
            new Paragraph({
              children: spansToDocxRuns(block.spans),
              indent: { firstLine: 720 },
              spacing: { line: 360 },
            })
          );
          break;
        case 'heading':
          const headingLevel = block.level === 2 ? HeadingLevel.HEADING_2 : 
                              block.level === 3 ? HeadingLevel.HEADING_3 : HeadingLevel.HEADING_4;
          children.push(
            new Paragraph({
              children: spansToDocxRuns(block.spans),
              heading: headingLevel,
              spacing: { before: 240, after: 120 },
            })
          );
          break;
        case 'sceneBreak':
          children.push(
            new Paragraph({
              text: '* * *',
              alignment: AlignmentType.CENTER,
              spacing: { before: 400, after: 400 },
            })
          );
          break;
      }
    }
    
    sections.push({
      properties: {
        page: {
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
        },
      },
      children,
    });
  }
  
  const doc = new Document({
    creator: book.author || 'Slate',
    title: book.title,
    sections,
  });
  
  return Packer.toBlob(doc);
}

/**
 * Export a single chapter as PDF (opens print dialog)
 */
export function exportChapterAsPdf(chapter: Chapter): void {
  const html = blockDocToHtml(chapter.doc, chapter.title);
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${escapeHtml(chapter.title)}</title>
        <style>
          @page { size: 6in 9in; margin: 1in; }
          body { font-family: Georgia, serif; font-size: 12pt; line-height: 1.6; }
          h1 { text-align: center; margin-bottom: 2em; page-break-after: avoid; }
          p { text-indent: 1.5em; margin: 0; orphans: 2; widows: 2; }
          .scene-break { text-align: center; margin: 2em 0; }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(chapter.title)}</h1>
        ${chapter.doc.blocks.map(block => {
          switch (block.type) {
            case 'paragraph':
              return `<p>${spansToHtml(block.spans)}</p>`;
            case 'heading':
              return `<h${block.level}>${spansToHtml(block.spans)}</h${block.level}>`;
            case 'sceneBreak':
              return '<div class="scene-break">* * *</div>';
            default:
              return '';
          }
        }).join('\n')}
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 250);
  }
}

/**
 * Export a single chapter as EPUB
 */
export async function exportChapterAsEpub(chapter: Chapter): Promise<void> {
  const zip = new JSZip();
  const uuid = `chapter-${chapter.id}`;
  
  // EPUB requires mimetype to be first and uncompressed
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  
  // META-INF/container.xml
  zip.file('META-INF/container.xml', `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);
  
  const oebps = zip.folder('OEBPS');
  if (!oebps) throw new Error('Failed to create OEBPS folder');
  
  // Package document (OPF)
  const now = new Date().toISOString();
  oebps.file('content.opf', `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">urn:uuid:${uuid}</dc:identifier>
    <dc:title>${escapeXml(chapter.title)}</dc:title>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">${now.slice(0, 19)}Z</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="css" href="styles.css" media-type="text/css"/>
    <item id="chapter" href="chapter.xhtml" media-type="application/xhtml+xml"/>
  </manifest>
  <spine>
    <itemref idref="chapter"/>
  </spine>
</package>`);
  
  // Navigation document
  oebps.file('nav.xhtml', `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>Table of Contents</title>
</head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>Contents</h1>
    <ol>
      <li><a href="chapter.xhtml">${escapeXml(chapter.title)}</a></li>
    </ol>
  </nav>
</body>
</html>`);
  
  // Stylesheet
  oebps.file('styles.css', `
body { font-family: Georgia, serif; line-height: 1.6; margin: 1em; }
h1 { text-align: center; margin-bottom: 2em; }
p { text-indent: 1.5em; margin: 0; }
.scene-break { text-align: center; margin: 1.5em 0; }
`);
  
  // Chapter content
  const contentHtml = chapter.doc.blocks.map(block => {
    switch (block.type) {
      case 'paragraph':
        return `<p>${spansToHtml(block.spans)}</p>`;
      case 'heading':
        return `<h${block.level}>${spansToHtml(block.spans)}</h${block.level}>`;
      case 'sceneBreak':
        return '<div class="scene-break">* * *</div>';
      default:
        return '';
    }
  }).join('\n');
  
  oebps.file('chapter.xhtml', `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>${escapeXml(chapter.title)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
  <h1>${escapeXml(chapter.title)}</h1>
${contentHtml}
</body>
</html>`);
  
  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/epub+zip',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });
  
  const filename = `${sanitizeFilename(chapter.title)}.epub`;
  downloadBlob(blob, filename);
}

// Helper for DOCX export
function spansToDocxRuns(spans: InlineSpan[]): TextRun[] {
  return spans.map(span => {
    return new TextRun({
      text: span.text,
      bold: span.marks?.bold,
      italics: span.marks?.italic,
    });
  });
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
 * Import a chapter from a text file
 */
export async function importChapterFromText(
  file: File,
  bookId: string
): Promise<Chapter> {
  const text = await file.text();
  const lines = text.split(/\r?\n/);
  
  // Try to extract title from first line if it looks like a heading
  let title = file.name.replace(/\.[^.]+$/, '');
  let contentStartIndex = 0;
  
  if (lines.length > 0) {
    const firstLine = lines[0].trim();
    // Check if first line looks like a chapter title (short, possibly with "Chapter" prefix)
    if (firstLine.length > 0 && firstLine.length < 100 && !firstLine.includes('.')) {
      title = firstLine;
      contentStartIndex = 1;
      // Skip empty line after title if present
      if (lines[1]?.trim() === '') {
        contentStartIndex = 2;
      }
    }
  }
  
  const contentLines = lines.slice(contentStartIndex);
  const doc = plainTextToBlockDoc(contentLines.join('\n'));
  
  const chapter = createNewChapter(bookId, title);
  chapter.doc = doc;
  
  return chapter;
}

/**
 * Import a chapter from a JSON file
 */
export async function importChapterFromJson(
  file: File,
  bookId: string
): Promise<Chapter> {
  const text = await file.text();
  const data = JSON.parse(text);
  
  // Validate structure
  if (!data.chapter || !data.chapter.doc) {
    throw new Error('Invalid chapter JSON format');
  }
  
  const chapter = createNewChapter(bookId, data.chapter.title || 'Imported Chapter');
  chapter.doc = data.chapter.doc;
  if (data.chapter.options) {
    chapter.options = { ...chapter.options, ...data.chapter.options };
  }
  
  return chapter;
}

/**
 * Import a chapter from file (auto-detect format)
 */
export async function importChapterFromFile(
  file: File,
  bookId: string
): Promise<Chapter> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    case 'json':
      return importChapterFromJson(file, bookId);
    case 'txt':
    case 'md':
      return importChapterFromText(file, bookId);
    case 'html':
    case 'htm':
      return importChapterFromHtml(file, bookId);
    case 'docx':
      return importChapterFromDocx(file, bookId);
    default:
      // Try to parse as text
      return importChapterFromText(file, bookId);
  }
}

/**
 * Import a chapter from DOCX file
 */
async function importChapterFromDocx(
  file: File,
  bookId: string
): Promise<Chapter> {
  // Use mammoth to extract text from DOCX
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const text = result.value;
  
  const title = file.name.replace(/\.[^.]+$/, '');
  const doc = plainTextToBlockDoc(text);
  
  const chapter = createNewChapter(bookId, title);
  chapter.doc = doc;
  
  return chapter;
}

/**
 * Import a chapter from HTML file
 */
async function importChapterFromHtml(
  file: File,
  bookId: string
): Promise<Chapter> {
  const html = await file.text();
  const title = file.name.replace(/\.[^.]+$/, '');
  
  // Parse HTML and extract text content
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  
  const blocks: Block[] = [];
  
  // Extract content from body
  const body = doc.body;
  for (const node of Array.from(body.childNodes)) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      const tagName = el.tagName.toLowerCase();
      
      if (tagName === 'p') {
        blocks.push(createParagraphBlock(el.textContent || ''));
      } else if (tagName.match(/^h[1-6]$/)) {
        const level = parseInt(tagName[1]) as 2 | 3 | 4 | 5 | 6;
        blocks.push({
          type: 'heading',
          level: Math.max(2, Math.min(6, level)) as 2 | 3 | 4 | 5 | 6,
          spans: [{ text: el.textContent || '' }],
        });
      } else if (tagName === 'hr') {
        blocks.push({ type: 'sceneBreak' });
      } else if (el.textContent?.trim()) {
        blocks.push(createParagraphBlock(el.textContent));
      }
    } else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      blocks.push(createParagraphBlock(node.textContent));
    }
  }
  
  const chapter = createNewChapter(bookId, title);
  chapter.doc = { type: 'doc', blocks: blocks.length > 0 ? blocks : [createParagraphBlock('')] };
  
  return chapter;
}

// Helper functions

function blockDocToPlainText(doc: BlockDoc, title: string): string {
  const lines: string[] = [title, '', ''];
  
  for (const block of doc.blocks) {
    switch (block.type) {
      case 'paragraph':
        lines.push(spansToPlainText(block.spans));
        lines.push('');
        break;
      case 'heading':
        lines.push(spansToPlainText(block.spans));
        lines.push('');
        break;
      case 'sceneBreak':
        lines.push('* * *');
        lines.push('');
        break;
      case 'image':
        if (block.caption) {
          lines.push(`[Image: ${block.caption}]`);
          lines.push('');
        }
        break;
    }
  }
  
  return lines.join('\n').trim();
}

function spansToPlainText(spans: InlineSpan[]): string {
  return spans.map(s => s.text).join('');
}

function blockDocToHtml(doc: BlockDoc, title: string): string {
  const contentHtml = doc.blocks.map(block => {
    switch (block.type) {
      case 'paragraph':
        return `<p>${spansToHtml(block.spans)}</p>`;
      case 'heading':
        return `<h${block.level}>${spansToHtml(block.spans)}</h${block.level}>`;
      case 'sceneBreak':
        return '<hr />';
      case 'image':
        const img = `<img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt || '')}" />`;
        return block.caption ? `<figure>${img}<figcaption>${escapeHtml(block.caption)}</figcaption></figure>` : img;
      default:
        return '';
    }
  }).join('\n');
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: Georgia, serif; max-width: 650px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; }
    h1 { text-align: center; margin-bottom: 2rem; }
    p { text-indent: 1.5em; margin: 0; }
    hr { border: none; text-align: center; margin: 2rem 0; }
    hr::before { content: "* * *"; color: #666; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
${contentHtml}
</body>
</html>`;
}

function spansToHtml(spans: InlineSpan[]): string {
  return spans.map(span => {
    let html = escapeHtml(span.text);
    if (span.marks?.bold) html = `<strong>${html}</strong>`;
    if (span.marks?.italic) html = `<em>${html}</em>`;
    if (span.marks?.linkHref) html = `<a href="${escapeHtml(span.marks.linkHref)}">${html}</a>`;
    return html;
  }).join('');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*]/g, '_').slice(0, 100);
}

function plainTextToBlockDoc(text: string): BlockDoc {
  const paragraphs = text.split(/\n\n+/);
  const blocks: Block[] = [];
  
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    
    // Check for scene break markers
    if (trimmed === '* * *' || trimmed === '***' || trimmed === '---' || trimmed === '* * * *') {
      blocks.push({ type: 'sceneBreak' });
    } else {
      blocks.push(createParagraphBlock(trimmed));
    }
  }
  
  return {
    type: 'doc',
    blocks: blocks.length > 0 ? blocks : [createParagraphBlock('')],
  };
}

function createParagraphBlock(text: string): ParagraphBlock {
  return {
    type: 'paragraph',
    spans: [{ text }],
  };
}

import JSZip from 'jszip';
import type { Book, Chapter, Theme } from '@/domain/types';
import { chapterToEpubXhtml, generateEpubStylesheet } from '@/serializers/block-to-epub';

/**
 * Generate a valid EPUB 3 file from a book.
 * Returns a Blob that can be downloaded.
 */
export async function generateEpub(
  book: Book,
  chapters: Chapter[],
  theme: Theme
): Promise<Blob> {
  const zip = new JSZip();

  // EPUB requires mimetype to be first and uncompressed
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  // META-INF/container.xml
  zip.file('META-INF/container.xml', generateContainerXml());

  // OEBPS folder
  const oebps = zip.folder('OEBPS');
  if (!oebps) throw new Error('Failed to create OEBPS folder');

  // Package document (OPF)
  oebps.file('content.opf', generateOpf(book, chapters));

  // Navigation document
  oebps.file('nav.xhtml', generateNav(book, chapters));

  // Stylesheet
  oebps.file('styles.css', generateEpubStylesheet(theme));

  // Chapter files
  chapters.forEach((chapter, index) => {
    const xhtml = chapterToEpubXhtml(chapter, theme, index + 1);
    oebps.file(`chapter-${index + 1}.xhtml`, xhtml);
  });

  // Generate the ZIP with proper EPUB settings
  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/epub+zip',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  return blob;
}

function generateContainerXml(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`;
}

function generateOpf(book: Book, chapters: Chapter[]): string {
  const now = new Date().toISOString();
  const uuid = `urn:uuid:${book.id}`;

  const manifestItems = chapters
    .map(
      (_, i) =>
        `    <item id="chapter-${i + 1}" href="chapter-${i + 1}.xhtml" media-type="application/xhtml+xml"/>`
    )
    .join('\n');

  const spineItems = chapters
    .map((_, i) => `    <itemref idref="chapter-${i + 1}"/>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${uuid}</dc:identifier>
    <dc:title>${escapeXml(book.title)}</dc:title>
    <dc:creator>${escapeXml(book.author || 'Unknown Author')}</dc:creator>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">${now.slice(0, 19)}Z</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="css" href="styles.css" media-type="text/css"/>
${manifestItems}
  </manifest>
  <spine>
${spineItems}
  </spine>
</package>`;
}

function generateNav(book: Book, chapters: Chapter[]): string {
  const tocItems = chapters
    .map((ch, i) => ({ chapter: ch, originalIndex: i + 1 }))
    .filter(({ chapter }) => !chapter.options.hideFromToc)
    .map(
      ({ chapter, originalIndex }) =>
        `      <li><a href="chapter-${originalIndex}.xhtml">${escapeXml(chapter.title)}</a></li>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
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
${tocItems}
    </ol>
  </nav>
</body>
</html>`;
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
 * Trigger download of a Blob as a file.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

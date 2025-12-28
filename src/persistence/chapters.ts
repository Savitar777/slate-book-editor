import { getDB } from './db';
import type { Chapter } from '@/domain/types';

export async function getChaptersByBook(bookId: string): Promise<Chapter[]> {
  const db = await getDB();
  return db.getAllFromIndex('chapters', 'by-book', bookId);
}

export async function getChapter(id: string): Promise<Chapter | undefined> {
  const db = await getDB();
  return db.get('chapters', id);
}

export async function saveChapter(chapter: Chapter): Promise<void> {
  const db = await getDB();
  await db.put('chapters', {
    ...chapter,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteChapter(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('chapters', id);
}

export async function getOrderedChapters(
  bookId: string,
  chapterOrder: string[]
): Promise<Chapter[]> {
  const chapters = await getChaptersByBook(bookId);
  const chapterMap = new Map(chapters.map((c) => [c.id, c]));
  
  // Return in order, filtering out any missing chapters
  const ordered: Chapter[] = [];
  for (const id of chapterOrder) {
    const chapter = chapterMap.get(id);
    if (chapter) {
      ordered.push(chapter);
    }
  }
  
  // Append any chapters not in the order (edge case)
  for (const chapter of chapters) {
    if (!chapterOrder.includes(chapter.id)) {
      ordered.push(chapter);
    }
  }
  
  return ordered;
}

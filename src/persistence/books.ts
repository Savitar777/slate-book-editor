import { getDB } from './db';
import type { Book } from '@/domain/types';

export async function getAllBooks(): Promise<Book[]> {
  const db = await getDB();
  const books = await db.getAll('books');
  // Sort by most recently updated
  return books.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function getBook(id: string): Promise<Book | undefined> {
  const db = await getDB();
  return db.get('books', id);
}

export async function saveBook(book: Book): Promise<void> {
  const db = await getDB();
  await db.put('books', {
    ...book,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteBook(id: string): Promise<void> {
  const db = await getDB();
  
  // Delete all chapters for this book
  const chapters = await db.getAllFromIndex('chapters', 'by-book', id);
  const tx = db.transaction(['books', 'chapters'], 'readwrite');
  
  for (const chapter of chapters) {
    await tx.objectStore('chapters').delete(chapter.id);
  }
  await tx.objectStore('books').delete(id);
  await tx.done;
}

export async function updateBookChapterOrder(
  bookId: string,
  chapterOrder: string[]
): Promise<void> {
  const db = await getDB();
  const book = await db.get('books', bookId);
  if (book) {
    book.chapterOrder = chapterOrder;
    book.updatedAt = new Date().toISOString();
    await db.put('books', book);
  }
}

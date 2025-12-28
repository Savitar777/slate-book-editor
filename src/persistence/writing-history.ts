import { getDB } from './db';
import type { WritingHabit } from '@/domain/types';

export async function getWritingHistory(bookId: string): Promise<WritingHabit[]> {
  const db = await getDB();
  const all = await db.getAll('writingHistory');
  return all.filter(h => h.bookId === bookId);
}

export async function saveWritingHabit(habit: WritingHabit): Promise<void> {
  const db = await getDB();
  await db.put('writingHistory', habit);
}

export async function getWritingHabitByDate(bookId: string, date: string): Promise<WritingHabit | undefined> {
  const db = await getDB();
  const all = await db.getAll('writingHistory');
  return all.find(h => h.bookId === bookId && h.date === date);
}

export async function deleteWritingHistory(bookId: string): Promise<void> {
  const db = await getDB();
  const all = await db.getAll('writingHistory');
  const toDelete = all.filter(h => h.bookId === bookId);
  for (const habit of toDelete) {
    await db.delete('writingHistory', habit.id);
  }
}

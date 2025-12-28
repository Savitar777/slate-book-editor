import { getDB } from './db';
import type { Theme } from '@/domain/types';

export async function getAllThemes(): Promise<Theme[]> {
  const db = await getDB();
  return db.getAll('themes');
}

export async function getTheme(id: string): Promise<Theme | undefined> {
  const db = await getDB();
  return db.get('themes', id);
}

export async function saveTheme(theme: Theme): Promise<void> {
  const db = await getDB();
  await db.put('themes', {
    ...theme,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteTheme(id: string): Promise<void> {
  const db = await getDB();
  const theme = await db.get('themes', id);
  // Don't allow deleting built-in themes
  if (theme && !theme.isBuiltIn) {
    await db.delete('themes', id);
  }
}

export async function duplicateTheme(
  themeId: string,
  newId: string,
  newName: string
): Promise<Theme | null> {
  const db = await getDB();
  const original = await db.get('themes', themeId);
  if (!original) return null;

  const now = new Date().toISOString();
  const newTheme: Theme = {
    ...original,
    id: newId,
    name: newName,
    isBuiltIn: false,
    createdAt: now,
    updatedAt: now,
  };

  await db.put('themes', newTheme);
  return newTheme;
}

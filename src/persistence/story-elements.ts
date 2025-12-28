import { getDB } from './db';
import type { StoryCharacter, StoryLocation, StoryItem, ChapterTemplate, ChapterElementLink } from '@/domain/types';

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

export async function getAllTemplates(): Promise<ChapterTemplate[]> {
  const db = await getDB();
  return db.getAll('templates');
}

export async function getTemplatesByCategory(category: string): Promise<ChapterTemplate[]> {
  const db = await getDB();
  const all = await db.getAll('templates');
  return all.filter(t => t.category === category);
}

export async function saveTemplate(template: ChapterTemplate): Promise<void> {
  const db = await getDB();
  await db.put('templates', template);
}

export async function deleteTemplate(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('templates', id);
}

// ---------------------------------------------------------------------------
// Characters
// ---------------------------------------------------------------------------

export async function getCharactersByBook(bookId: string): Promise<StoryCharacter[]> {
  const db = await getDB();
  const all = await db.getAll('characters');
  return all.filter(c => c.bookId === bookId);
}

export async function getCharacter(id: string): Promise<StoryCharacter | undefined> {
  const db = await getDB();
  return db.get('characters', id);
}

export async function saveCharacter(character: StoryCharacter): Promise<void> {
  const db = await getDB();
  await db.put('characters', character);
}

export async function deleteCharacter(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('characters', id);
}

// ---------------------------------------------------------------------------
// Locations
// ---------------------------------------------------------------------------

export async function getLocationsByBook(bookId: string): Promise<StoryLocation[]> {
  const db = await getDB();
  const all = await db.getAll('locations');
  return all.filter(l => l.bookId === bookId);
}

export async function getLocation(id: string): Promise<StoryLocation | undefined> {
  const db = await getDB();
  return db.get('locations', id);
}

export async function saveLocation(location: StoryLocation): Promise<void> {
  const db = await getDB();
  await db.put('locations', location);
}

export async function deleteLocation(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('locations', id);
}

// ---------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------

export async function getItemsByBook(bookId: string): Promise<StoryItem[]> {
  const db = await getDB();
  const all = await db.getAll('items');
  return all.filter(i => i.bookId === bookId);
}

export async function getItem(id: string): Promise<StoryItem | undefined> {
  const db = await getDB();
  return db.get('items', id);
}

export async function saveItem(item: StoryItem): Promise<void> {
  const db = await getDB();
  await db.put('items', item);
}

export async function deleteItem(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('items', id);
}

// ---------------------------------------------------------------------------
// Chapter ↔ Story Element Links (Continuity)
// ---------------------------------------------------------------------------

export async function getChapterElementLinksByBook(bookId: string): Promise<ChapterElementLink[]> {
  const db = await getDB();
  const all = await db.getAll('chapterElementLinks');
  return all.filter(l => l.bookId === bookId);
}

export async function getChapterElementLinksByChapter(chapterId: string): Promise<ChapterElementLink[]> {
  const db = await getDB();
  const all = await db.getAll('chapterElementLinks');
  return all.filter(l => l.chapterId === chapterId);
}

export async function saveChapterElementLink(link: ChapterElementLink): Promise<void> {
  const db = await getDB();
  await db.put('chapterElementLinks', link);
}

export async function deleteChapterElementLink(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('chapterElementLinks', id);
}

export async function deleteChapterElementLinksByElement(
  bookId: string,
  elementType: ChapterElementLink['elementType'],
  elementId: string
): Promise<void> {
  const db = await getDB();
  const all = await db.getAll('chapterElementLinks');
  const matches = all.filter(l => l.bookId === bookId && l.elementType === elementType && l.elementId === elementId);
  await Promise.all(matches.map(m => db.delete('chapterElementLinks', m.id)));
}

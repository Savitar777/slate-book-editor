import { getDB } from '@/persistence/db';

export interface BackupData {
  version: number;
  timestamp: string;
  books: any[];
  chapters: any[];
  themes: any[];
  templates: any[];
  characters: any[];
  locations: any[];
  items: any[];
  writingHistory: any[];
  settings: any;
}

/**
 * Export all user data from IndexedDB to a JSON backup file
 */
export async function createBackup(): Promise<BackupData> {
  const db = await getDB();
  
  const [books, chapters, themes, templates, characters, locations, items, writingHistory] = await Promise.all([
    db.getAll('books'),
    db.getAll('chapters'),
    db.getAll('themes'),
    db.getAll('templates'),
    db.getAll('characters'),
    db.getAll('locations'),
    db.getAll('items'),
    db.getAll('writingHistory'),
  ]);

  // Get settings from localStorage
  let settings = null;
  try {
    const stored = localStorage.getItem('slate-settings');
    if (stored) {
      settings = JSON.parse(stored);
    }
  } catch (err) {
    console.error('Failed to get settings for backup:', err);
  }

  // Get tasks and notes from localStorage
  let tasks = null;
  let notes: Record<string, any[]> = {};
  try {
    const storedTasks = localStorage.getItem('slate-tasks');
    if (storedTasks) {
      tasks = JSON.parse(storedTasks);
    }
    
    // Get notes for each book
    for (const book of books) {
      const storedNotes = localStorage.getItem(`slate-notes-${book.id}`);
      if (storedNotes) {
        notes[book.id] = JSON.parse(storedNotes);
      }
    }
  } catch (err) {
    console.error('Failed to get localStorage data for backup:', err);
  }

  return {
    version: 1,
    timestamp: new Date().toISOString(),
    books,
    chapters,
    themes: themes.filter(t => !t.isBuiltIn), // Only backup custom themes
    templates,
    characters,
    locations,
    items,
    writingHistory,
    settings: {
      app: settings,
      tasks,
      notes,
    },
  };
}

/**
 * Download a backup as a JSON file
 */
export async function downloadBackup(): Promise<void> {
  const backup = await createBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const filename = `slate-backup-${new Date().toISOString().slice(0, 10)}.json`;
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Restore data from a backup file
 */
export async function restoreBackup(file: File): Promise<{ success: boolean; message: string; stats?: any }> {
  try {
    const text = await file.text();
    const backup: BackupData = JSON.parse(text);
    
    // Validate backup format
    if (!backup.version || !backup.timestamp) {
      return { success: false, message: 'Invalid backup file format' };
    }
    
    const db = await getDB();
    
    // Track stats
    const stats = {
      books: 0,
      chapters: 0,
      themes: 0,
      templates: 0,
      characters: 0,
      locations: 0,
      items: 0,
    };
    
    // Restore books
    if (backup.books?.length) {
      const tx = db.transaction('books', 'readwrite');
      for (const book of backup.books) {
        await tx.store.put(book);
        stats.books++;
      }
      await tx.done;
    }
    
    // Restore chapters
    if (backup.chapters?.length) {
      const tx = db.transaction('chapters', 'readwrite');
      for (const chapter of backup.chapters) {
        await tx.store.put(chapter);
        stats.chapters++;
      }
      await tx.done;
    }
    
    // Restore custom themes
    if (backup.themes?.length) {
      const tx = db.transaction('themes', 'readwrite');
      for (const theme of backup.themes) {
        await tx.store.put(theme);
        stats.themes++;
      }
      await tx.done;
    }
    
    // Restore templates
    if (backup.templates?.length) {
      const tx = db.transaction('templates', 'readwrite');
      for (const template of backup.templates) {
        await tx.store.put(template);
        stats.templates++;
      }
      await tx.done;
    }
    
    // Restore characters
    if (backup.characters?.length) {
      const tx = db.transaction('characters', 'readwrite');
      for (const character of backup.characters) {
        await tx.store.put(character);
        stats.characters++;
      }
      await tx.done;
    }
    
    // Restore locations
    if (backup.locations?.length) {
      const tx = db.transaction('locations', 'readwrite');
      for (const location of backup.locations) {
        await tx.store.put(location);
        stats.locations++;
      }
      await tx.done;
    }
    
    // Restore items
    if (backup.items?.length) {
      const tx = db.transaction('items', 'readwrite');
      for (const item of backup.items) {
        await tx.store.put(item);
        stats.items++;
      }
      await tx.done;
    }
    
    // Restore writing history
    if (backup.writingHistory?.length) {
      const tx = db.transaction('writingHistory', 'readwrite');
      for (const entry of backup.writingHistory) {
        await tx.store.put(entry);
      }
      await tx.done;
    }
    
    // Restore settings to localStorage
    if (backup.settings) {
      if (backup.settings.app) {
        localStorage.setItem('slate-settings', JSON.stringify(backup.settings.app));
      }
      if (backup.settings.tasks) {
        localStorage.setItem('slate-tasks', JSON.stringify(backup.settings.tasks));
      }
      if (backup.settings.notes) {
        for (const [bookId, notes] of Object.entries(backup.settings.notes)) {
          localStorage.setItem(`slate-notes-${bookId}`, JSON.stringify(notes));
        }
      }
    }
    
    return {
      success: true,
      message: `Restored ${stats.books} books, ${stats.chapters} chapters, and ${stats.themes} custom themes`,
      stats,
    };
  } catch (err) {
    console.error('Backup restore failed:', err);
    return { success: false, message: err instanceof Error ? err.message : 'Failed to restore backup' };
  }
}

/**
 * Create an automatic backup (stored in localStorage as a lightweight snapshot)
 */
export async function createAutoBackup(): Promise<void> {
  try {
    const backup = await createBackup();
    
    // Store a lightweight version (just metadata and recent changes)
    const lightBackup = {
      timestamp: backup.timestamp,
      bookCount: backup.books.length,
      chapterCount: backup.chapters.length,
      lastBooks: backup.books.slice(0, 5).map(b => ({ id: b.id, title: b.title, updatedAt: b.updatedAt })),
    };
    
    localStorage.setItem('slate-auto-backup', JSON.stringify(lightBackup));
    localStorage.setItem('slate-last-backup', backup.timestamp);
  } catch (err) {
    console.error('Auto backup failed:', err);
  }
}

/**
 * Get info about the last backup
 */
export function getLastBackupInfo(): { timestamp: string | null; bookCount?: number } {
  try {
    const autoBackup = localStorage.getItem('slate-auto-backup');
    if (autoBackup) {
      const data = JSON.parse(autoBackup);
      return { timestamp: data.timestamp, bookCount: data.bookCount };
    }
    
    const lastBackup = localStorage.getItem('slate-last-backup');
    return { timestamp: lastBackup };
  } catch {
    return { timestamp: null };
  }
}

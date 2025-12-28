import { create } from 'zustand';
import type { Book, Chapter, Theme, WritingHabit } from '@/domain/types';
import { createNewBook, createNewChapter } from '@/domain/defaults';
import * as persistence from '@/persistence';

interface BookStore {
  // State
  books: Book[];
  currentBook: Book | null;
  chapters: Chapter[];
  currentChapter: Chapter | null;
  themes: Theme[];
  currentTheme: Theme | null;
  writingHistory: WritingHabit[];
  isLoading: boolean;
  error: string | null;

  // Actions - Books
  loadBooks: () => Promise<void>;
  loadBook: (id: string) => Promise<void>;
  createBook: (title?: string) => Promise<Book>;
  updateBook: (book: Book) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;

  // Actions - Chapters
  loadChapters: (bookId: string) => Promise<void>;
  selectChapter: (id: string) => void;
  createChapter: (title?: string) => Promise<Chapter | null>;
  updateChapter: (chapter: Chapter) => Promise<void>;
  deleteChapter: (id: string) => Promise<void>;
  reorderChapters: (newOrder: string[]) => Promise<void>;

  // Actions - Themes
  loadThemes: () => Promise<void>;
  selectTheme: (id: string) => Promise<void>;
  updateTheme: (theme: Theme) => Promise<void>;
  duplicateTheme: (themeId: string, newName: string) => Promise<Theme | null>;
  deleteTheme: (id: string) => Promise<void>;
  createTheme: (name: string) => Promise<Theme>;

  // Actions - Writing History
  loadWritingHistory: (bookId: string) => Promise<void>;
  recordWritingSession: (wordsWritten: number, minutesWritten: number) => Promise<void>;

  // Actions - Utility
  clearError: () => void;
}

export const useBookStore = create<BookStore>((set, get) => ({
  // Initial state
  books: [],
  currentBook: null,
  chapters: [],
  currentChapter: null,
  themes: [],
  currentTheme: null,
  writingHistory: [],
  isLoading: false,
  error: null,

  // Books
  loadBooks: async () => {
    set({ isLoading: true, error: null });
    try {
      const books = await persistence.getAllBooks();
      set({ books, isLoading: false });
    } catch (err) {
      set({ error: 'Failed to load books', isLoading: false });
    }
  },

  loadBook: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const book = await persistence.getBook(id);
      if (book) {
        set({ currentBook: book });
        // Load chapters and theme
        await get().loadChapters(id);
        await get().loadThemes();
        if (book.themeId) {
          await get().selectTheme(book.themeId);
        }
      }
      set({ isLoading: false });
    } catch (err) {
      set({ error: 'Failed to load book', isLoading: false });
    }
  },

  createBook: async (title?: string) => {
    const book = createNewBook(title);
    await persistence.saveBook(book);
    set((state) => ({ books: [book, ...state.books] }));
    return book;
  },

  updateBook: async (book: Book) => {
    await persistence.saveBook(book);
    set((state) => ({
      currentBook: state.currentBook?.id === book.id ? book : state.currentBook,
      books: state.books.map((b) => (b.id === book.id ? book : b)),
    }));
  },

  deleteBook: async (id: string) => {
    await persistence.deleteBook(id);
    set((state) => ({
      books: state.books.filter((b) => b.id !== id),
      currentBook: state.currentBook?.id === id ? null : state.currentBook,
    }));
  },

  // Chapters
  loadChapters: async (bookId: string) => {
    const { currentBook } = get();
    if (!currentBook) return;

    const chapters = await persistence.getOrderedChapters(
      bookId,
      currentBook.chapterOrder
    );
    set({ chapters });

    // Select first chapter if none selected
    if (chapters.length > 0 && !get().currentChapter) {
      set({ currentChapter: chapters[0] });
    }
  },

  selectChapter: (id: string) => {
    const chapter = get().chapters.find((c) => c.id === id);
    if (chapter) {
      set({ currentChapter: chapter });
    }
  },

  createChapter: async (title?: string) => {
    const { currentBook } = get();
    if (!currentBook) return null;

    const chapter = createNewChapter(currentBook.id, title);
    await persistence.saveChapter(chapter);

    // Update book's chapter order
    const newOrder = [...currentBook.chapterOrder, chapter.id];
    await persistence.updateBookChapterOrder(currentBook.id, newOrder);

    set((state) => ({
      chapters: [...state.chapters, chapter],
      currentChapter: chapter,
      currentBook: state.currentBook
        ? { ...state.currentBook, chapterOrder: newOrder }
        : null,
    }));

    return chapter;
  },

  updateChapter: async (chapter: Chapter) => {
    await persistence.saveChapter(chapter);
    set((state) => ({
      chapters: state.chapters.map((c) => (c.id === chapter.id ? chapter : c)),
      currentChapter:
        state.currentChapter?.id === chapter.id ? chapter : state.currentChapter,
    }));
  },

  deleteChapter: async (id: string) => {
    const { currentBook, chapters, currentChapter } = get();
    if (!currentBook) return;

    await persistence.deleteChapter(id);

    const newOrder = currentBook.chapterOrder.filter((cid) => cid !== id);
    await persistence.updateBookChapterOrder(currentBook.id, newOrder);

    const newChapters = chapters.filter((c) => c.id !== id);
    const newCurrentChapter =
      currentChapter?.id === id ? newChapters[0] || null : currentChapter;

    set({
      chapters: newChapters,
      currentChapter: newCurrentChapter,
      currentBook: { ...currentBook, chapterOrder: newOrder },
    });
  },

  reorderChapters: async (newOrder: string[]) => {
    const { currentBook, chapters } = get();
    if (!currentBook) return;

    await persistence.updateBookChapterOrder(currentBook.id, newOrder);

    // Reorder chapters array to match
    const chapterMap = new Map(chapters.map((c) => [c.id, c]));
    const reorderedChapters = newOrder
      .map((id) => chapterMap.get(id))
      .filter((c): c is Chapter => c !== undefined);

    set({
      chapters: reorderedChapters,
      currentBook: { ...currentBook, chapterOrder: newOrder },
    });
  },

  // Themes
  loadThemes: async () => {
    const themes = await persistence.getAllThemes();
    set({ themes });
  },

  selectTheme: async (id: string) => {
    const theme = await persistence.getTheme(id);
    if (theme) {
      set({ currentTheme: theme });

      // Update book's theme reference
      const { currentBook } = get();
      if (currentBook && currentBook.themeId !== id) {
        await get().updateBook({ ...currentBook, themeId: id });
      }
    }
  },

  updateTheme: async (theme: Theme) => {
    await persistence.saveTheme(theme);
    set((state) => ({
      themes: state.themes.map((t) => (t.id === theme.id ? theme : t)),
      currentTheme:
        state.currentTheme?.id === theme.id ? theme : state.currentTheme,
    }));
  },

  duplicateTheme: async (themeId: string, newName: string) => {
    const newId = crypto.randomUUID();
    const newTheme = await persistence.duplicateTheme(themeId, newId, newName);
    if (newTheme) {
      set((state) => ({
        themes: [...state.themes, newTheme],
      }));
      // Select the new theme
      await get().selectTheme(newId);
    }
    return newTheme;
  },

  deleteTheme: async (id: string) => {
    const { themes, currentTheme } = get();
    const theme = themes.find((t) => t.id === id);
    
    // Don't allow deleting built-in themes
    if (!theme || theme.isBuiltIn) return;
    
    await persistence.deleteTheme(id);
    
    // If deleting current theme, switch to first available theme
    const remainingThemes = themes.filter((t) => t.id !== id);
    set({
      themes: remainingThemes,
      currentTheme: currentTheme?.id === id ? remainingThemes[0] || null : currentTheme,
    });
  },

  createTheme: async (name: string) => {
    const { themes } = get();
    // Use first built-in theme as base
    const baseTheme = themes.find((t) => t.isBuiltIn) || themes[0];
    
    const now = new Date().toISOString();
    const newTheme: Theme = {
      ...baseTheme,
      id: crypto.randomUUID(),
      name,
      isBuiltIn: false,
      createdAt: now,
      updatedAt: now,
    };
    
    await persistence.saveTheme(newTheme);
    set((state) => ({
      themes: [...state.themes, newTheme],
    }));
    
    // Select the new theme
    await get().selectTheme(newTheme.id);
    return newTheme;
  },

  // Writing History
  loadWritingHistory: async (bookId: string) => {
    const history = await persistence.getWritingHistory(bookId);
    set({ writingHistory: history });
  },

  recordWritingSession: async (wordsWritten: number, minutesWritten: number) => {
    const { currentBook } = get();
    if (!currentBook) return;

    const today = new Date().toISOString().split('T')[0];
    const existingEntry = get().writingHistory.find(h => h.date === today);
    
    const habit: WritingHabit = {
      id: existingEntry?.id || crypto.randomUUID(),
      bookId: currentBook.id,
      date: today,
      wordsWritten: (existingEntry?.wordsWritten || 0) + wordsWritten,
      minutesWritten: (existingEntry?.minutesWritten || 0) + minutesWritten,
      goalMet: ((existingEntry?.wordsWritten || 0) + wordsWritten) >= currentBook.goals.dailyWordTarget,
    };

    await persistence.saveWritingHabit(habit);
    
    set((state) => ({
      writingHistory: existingEntry
        ? state.writingHistory.map(h => h.id === habit.id ? habit : h)
        : [...state.writingHistory, habit],
    }));
  },

  // Utility
  clearError: () => set({ error: null }),
}));

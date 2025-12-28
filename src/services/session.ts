'use client';

export interface SessionData {
  lastPath: string;
  lastBookId?: string;
  lastBookTitle?: string;
  lastTab?: string;
  timestamp: number;
}

const SESSION_KEY = 'slate-session';

export function saveSession(path: string, bookId?: string, bookTitle?: string, tab?: string): void {
  if (typeof window === 'undefined') return;
  
  const session: SessionData = {
    lastPath: path,
    lastBookId: bookId,
    lastBookTitle: bookTitle,
    lastTab: tab,
    timestamp: Date.now(),
  };
  
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch (e) {
    console.error('Failed to save session:', e);
  }
}

export function getSession(): SessionData | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    
    const session: SessionData = JSON.parse(stored);
    
    // Session expires after 7 days
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - session.timestamp > sevenDays) {
      clearSession();
      return null;
    }
    
    return session;
  } catch (e) {
    console.error('Failed to get session:', e);
    return null;
  }
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (e) {
    console.error('Failed to clear session:', e);
  }
}

export function getTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  
  return new Date(timestamp).toLocaleDateString();
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, X, BookOpen } from 'lucide-react';
import { getSession, clearSession, getTimeAgo, type SessionData } from '@/services/session';

interface WelcomeBackNotificationProps {
  currentPath: string;
  onDismiss?: () => void;
}

export function WelcomeBackNotification({ currentPath, onDismiss }: WelcomeBackNotificationProps) {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Only show on the home/books page
    if (currentPath !== '/books' && currentPath !== '/') {
      return;
    }

    const savedSession = getSession();
    
    // Only show if there's a saved session and it's different from current path
    if (savedSession && savedSession.lastPath !== currentPath && savedSession.lastPath !== '/books') {
      setSession(savedSession);
      // Small delay for smoother UX
      setTimeout(() => setIsVisible(true), 500);
    }
  }, [currentPath]);

  const handleResume = () => {
    if (session) {
      router.push(session.lastPath);
      setIsVisible(false);
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    setIsVisible(false);
    clearSession();
    onDismiss?.();
  };

  if (!session || !isVisible || isDismissed) return null;

  const getTabLabel = (tab?: string) => {
    switch (tab) {
      case 'write': return 'Writing';
      case 'theme': return 'Formatting';
      case 'stats': return 'Statistics';
      case 'elements': return 'Elements';
      case 'export': return 'Export';
      case 'plotting': return 'Plotting';
      case 'preview': return 'Preview';
      default: return tab || 'Editor';
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 transition-all duration-300 ease-out transform translate-y-0 opacity-100">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 max-w-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
            <BookOpen className="text-white" size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-800 mb-1">Welcome back!</h3>
            <p className="text-sm text-slate-500 mb-3">
              You were working on <span className="font-medium text-slate-700">&quot;{session.lastBookTitle || 'your manuscript'}&quot;</span>
              {session.lastTab && (
                <> in <span className="font-medium text-slate-700">{getTabLabel(session.lastTab)}</span></>
              )}
              {' '}<span className="text-slate-400">({getTimeAgo(session.timestamp)})</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={handleResume}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md"
              >
                Continue where you left off
                <ArrowRight size={14} />
              </button>
              <button
                onClick={handleDismiss}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Dismiss"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

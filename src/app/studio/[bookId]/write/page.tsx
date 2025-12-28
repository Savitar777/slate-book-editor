'use client';

import { useState, useMemo, useEffect, useCallback, useRef, memo, lazy, Suspense } from 'react';
import { useBookStore } from '@/store';
import { useSettings } from '@/context/SettingsContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ConfirmModal } from '@/components/ConfirmModal';
import dynamic from 'next/dynamic';
import Image from 'next/image';

// Dynamic imports for heavy components to improve initial load
const TiptapEditor = dynamic(() => import('@/components/editor/TiptapEditor').then(mod => mod.TiptapEditor), {
  loading: () => <div className="flex-1 flex items-center justify-center"><div className="animate-pulse text-slate-400">Loading editor...</div></div>,
  ssr: false,
});

const ZenMode = dynamic(() => import('@/components/editor/ZenMode').then(mod => mod.ZenMode), {
  ssr: false,
});

const TemplatePicker = dynamic(() => import('@/components/editor/TemplatePicker').then(mod => mod.TemplatePicker), {
  ssr: false,
});
import { blockDocToHtml } from '@/serializers/block-to-html';
import { 
  exportChapterAsText, 
  exportChapterAsJson, 
  exportChapterAsHtml,
  exportChapterAsDocx,
  exportChapterAsPdf,
  exportChapterAsEpub,
  importChapterFromFile 
} from '@/services/chapter-io';
import * as persistence from '@/persistence';
import { createNewChapter } from '@/domain/defaults';
import { 
  FileText, 
  Copyright, 
  List, 
  Map, 
  Plus, 
  MoreVertical,
  GripVertical,
  Clock,
  Download,
  Check,
  Target,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Trash2,
  Copy,
  Play,
  Pause,
  RotateCcw,
  Flame,
  Calendar,
  Edit2,
  TrendingUp,
  Upload,
  Image as ImageIcon,
  Settings,
  BookOpen,
  AlignLeft,
  Type,
  Keyboard,
  Loader2,
  Cloud,
  CloudOff,
  HardDrive,
} from 'lucide-react';
import { countWordsInDoc } from '@/domain/wordcount';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Chapter, GoalSettings } from '@/domain/types';

// Sortable Chapter Item Component - Memoized to prevent unnecessary re-renders
const SortableChapterItem = memo(function SortableChapterItem({
  chapter,
  index,
  isActive,
  onSelect,
}: {
  chapter: Chapter;
  index: number;
  isActive: boolean;
  onSelect: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: chapter.id });

  const style = useMemo(() => ({
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }), [transform, transition, isDragging]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors ${
        isActive
          ? 'bg-slate-200'
          : 'hover:bg-slate-100'
      }`}
      onClick={onSelect}
    >
      <button
        className="p-0.5 text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={12} />
      </button>
      <FileText size={14} className="text-slate-400 flex-shrink-0" />
      <span className={`text-sm truncate flex-1 ${isActive ? 'text-slate-900 font-medium' : 'text-slate-700'}`}>
        {index + 1}. {chapter.title}
      </span>
    </div>
  );
});

const PREVIEW_FONTS = ['Palatino', 'Georgia', 'Merriweather', 'Times New Roman'];
const PREVIEW_DEVICES = [
  { id: 'ipad', name: 'iPad', width: 280, height: 380 },
  { id: 'kindle', name: 'Kindle', width: 240, height: 340 },
  { id: 'phone', name: 'Phone', width: 180, height: 300 },
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function WritePage() {
  const {
    chapters,
    currentChapter,
    currentBook,
    currentTheme,
    selectChapter,
    createChapter,
    updateChapter,
    deleteChapter,
    reorderChapters,
    updateBook,
    loadChapters,
    recordWritingSession,
    loadWritingHistory,
  } = useBookStore();
  
  // Get app settings
  const { settings: appSettings } = useSettings();
  
  // Writing session tracking
  const sessionStartTime = useRef<number>(Date.now());
  const sessionStartWords = useRef<number>(0);
  const lastRecordedWords = useRef<number>(0);

  // Panel states
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [rightPanelTab, setRightPanelTab] = useState<'preview' | 'goals'>('preview');
  const [focusMode, setFocusMode] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [zenModeContent, setZenModeContent] = useState('');
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [previewDevice, setPreviewDevice] = useState(appSettings.defaultPreviewDevice);
  const [previewFont, setPreviewFont] = useState(appSettings.defaultPreviewFont);

  // Timer state
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(appSettings.defaultSprintDuration * 60);
  const [timerDuration, setTimerDuration] = useState(appSettings.defaultSprintDuration);
  const [timerGoal, setTimerGoal] = useState(appSettings.defaultSprintGoal);
  const [showTimerSettings, setShowTimerSettings] = useState(false);
  const [customTimerMinutes, setCustomTimerMinutes] = useState(appSettings.defaultSprintDuration);
  
  // Timer presets
  const TIMER_PRESETS = [
    { label: '15 min', minutes: 15 },
    { label: '25 min', minutes: 25 },
    { label: '45 min', minutes: 45 },
    { label: '60 min', minutes: 60 },
  ];

  // Autosave indicator state
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  
  // Keyboard shortcuts modal
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  
  // Delete chapter confirmation
  const [deleteChapterConfirm, setDeleteChapterConfirm] = useState(false);

  // Front matter modal state - null = closed, otherwise type of front matter
  const [frontMatterModal, setFrontMatterModal] = useState<'title' | 'copyright' | 'toc' | 'dedication' | 'prologue' | 'epilogue' | null>(null);
  
  // Modal mode: 'select' = choosing template, 'edit' = editing content
  const [frontMatterMode, setFrontMatterMode] = useState<'select' | 'edit'>('select');
  
  // Selected templates state
  const [selectedTemplates, setSelectedTemplates] = useState({
    title: '',
    copyright: '',
    toc: '',
    dedication: '',
    prologue: '',
    epilogue: '',
  });
  
  // Temporary selection while modal is open
  const [tempSelection, setTempSelection] = useState<string>('');
  
  // Front matter content state
  const [frontMatterContent, setFrontMatterContent] = useState({
    title: { subtitle: '', coverImage: '' },
    copyright: { year: new Date().getFullYear().toString(), publisher: '', isbn: '', customText: '' },
    toc: { showPageNumbers: true },
    dedication: { text: 'For those who believed in me...' },
    prologue: { title: 'Prologue', content: '' },
    epilogue: { title: 'Epilogue', content: '' },
  });

  // Handle cover image upload
  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result as string;
        setFrontMatterContent(prev => ({
          ...prev,
          title: { ...prev.title, coverImage: imageData }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Chapter menu state
  const [showChapterMenu, setShowChapterMenu] = useState(false);
  const [showExportSubmenu, setShowExportSubmenu] = useState(false);
  const chapterFileInputRef = useRef<HTMLInputElement>(null);
  
  // Chapter settings modal state
  const [showChapterSettings, setShowChapterSettings] = useState(false);
  const [chapterSettings, setChapterSettings] = useState({
    hideTitle: false,
    hideFromToc: false,
    startOnNewPage: true,
    notes: '',
  });
  
  // Character count state
  const [liveCharCount, setLiveCharCount] = useState(0);

  // Goals editing state
  const [isEditingGoals, setIsEditingGoals] = useState(false);
  const [editedGoals, setEditedGoals] = useState<GoalSettings | null>(null);

  // Real-time word count from editor
  const [liveWordCount, setLiveWordCount] = useState(0);

  // Real-time HTML content for preview
  const [liveHtmlContent, setLiveHtmlContent] = useState('');

  // Sync edited goals when book changes
  useEffect(() => {
    if (currentBook) {
      setEditedGoals(currentBook.goals);
      loadWritingHistory(currentBook.id);
    }
  }, [currentBook, loadWritingHistory]);

  // Track writing session and record progress periodically
  useEffect(() => {
    // Initialize session start values
    if (liveWordCount > 0 && sessionStartWords.current === 0) {
      sessionStartWords.current = liveWordCount;
      lastRecordedWords.current = liveWordCount;
      sessionStartTime.current = Date.now();
    }
    
    // Record session every 50 words written or every 5 minutes
    const wordsWrittenSinceLastRecord = liveWordCount - lastRecordedWords.current;
    const minutesSinceStart = Math.floor((Date.now() - sessionStartTime.current) / 60000);
    
    if (wordsWrittenSinceLastRecord >= 50 || (wordsWrittenSinceLastRecord > 0 && minutesSinceStart >= 5)) {
      const minutesWritten = Math.max(1, Math.floor((Date.now() - sessionStartTime.current) / 60000));
      recordWritingSession(wordsWrittenSinceLastRecord, minutesWritten);
      lastRecordedWords.current = liveWordCount;
      sessionStartTime.current = Date.now();
    }
  }, [liveWordCount, recordWritingSession]);

  // Record remaining words when leaving page
  useEffect(() => {
    const handleBeforeUnload = () => {
      const wordsWritten = liveWordCount - lastRecordedWords.current;
      if (wordsWritten > 0) {
        const minutesWritten = Math.max(1, Math.floor((Date.now() - sessionStartTime.current) / 60000));
        recordWritingSession(wordsWritten, minutesWritten);
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      handleBeforeUnload();
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [liveWordCount, recordWritingSession]);

  // Create chapter handler (defined before useEffect that uses it)
  const handleCreateChapter = useCallback(async () => {
    await createChapter('Untitled Chapter');
  }, [createChapter]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape to close modals
      if (e.key === 'Escape') {
        if (showKeyboardShortcuts) setShowKeyboardShortcuts(false);
        if (showChapterSettings) setShowChapterSettings(false);
        if (showChapterMenu) { setShowChapterMenu(false); setShowExportSubmenu(false); }
        if (frontMatterModal) setFrontMatterModal(null);
      }
      
      // Ctrl+/ - Show keyboard shortcuts
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setShowKeyboardShortcuts(!showKeyboardShortcuts);
      }
      
      // Ctrl+S - Show saved confirmation (content auto-saves)
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        // Content is already auto-saved, update lastSavedAt to show feedback
        setLastSavedAt(new Date());
      }
      
      // Ctrl+Shift+F - Toggle focus mode
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'F') {
        e.preventDefault();
        setFocusMode(!focusMode);
      }
      
      // Ctrl+N - New chapter (when not in text input)
      if ((e.ctrlKey || e.metaKey) && e.key === 'n' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        handleCreateChapter();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showChapterSettings, showChapterMenu, frontMatterModal, focusMode, showKeyboardShortcuts, handleCreateChapter]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(s => s - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setTimerActive(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, timerSeconds]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const resetTimer = () => {
    setTimerSeconds(timerDuration * 60);
    setTimerActive(false);
  };

  const setTimerPreset = (minutes: number) => {
    setTimerDuration(minutes);
    setTimerSeconds(minutes * 60);
    setTimerActive(false);
    setShowTimerSettings(false);
  };

  const applyCustomTimer = () => {
    const mins = Math.max(1, Math.min(180, customTimerMinutes)); // 1-180 minutes
    setTimerDuration(mins);
    setTimerSeconds(mins * 60);
    setTimerActive(false);
    setShowTimerSettings(false);
  };

  // Open front matter modal - show edit mode if template selected, otherwise selection mode
  const openFrontMatterModal = (type: 'title' | 'copyright' | 'toc' | 'dedication' | 'prologue' | 'epilogue') => {
    const currentSelection = selectedTemplates[type];
    if (currentSelection) {
      // Template already selected - open in edit mode
      setFrontMatterMode('edit');
      setTempSelection(currentSelection);
    } else {
      // No template selected - open in selection mode
      setFrontMatterMode('select');
      setTempSelection('');
    }
    setFrontMatterModal(type);
  };

  // Switch to template selection mode (from edit mode)
  const switchToTemplateSelection = () => {
    if (frontMatterModal) {
      setTempSelection(selectedTemplates[frontMatterModal]);
      setFrontMatterMode('select');
    }
  };

  // Handle template selection
  const handleTemplateSelect = (templateId: string) => {
    setTempSelection(templateId);
  };

  // Apply selected template and create editable chapter
  const applyTemplate = async () => {
    if (frontMatterModal && tempSelection && currentBook) {
      setSelectedTemplates(prev => ({
        ...prev,
        [frontMatterModal]: tempSelection
      }));
      
      // Create a chapter for this front matter item so it can be edited
      const frontMatterTitles: Record<string, string> = {
        'title': 'Title Page',
        'copyright': 'Copyright',
        'dedication': 'Dedication',
        'prologue': 'Prologue',
        'epilogue': 'Epilogue',
        'toc': 'Table of Contents',
      };
      
      const chapterType = frontMatterModal === 'title' ? 'title-page' : frontMatterModal;
      const title = frontMatterTitles[frontMatterModal] || frontMatterModal;
      
      // Check if front matter chapter already exists
      const existingChapter = chapters.find(c => c.chapterType === chapterType);
      
      if (!existingChapter) {
        // Create new front matter chapter
        const newChapter = {
          ...createNewChapter(currentBook.id, title),
          chapterType: chapterType as any,
          options: {
            hideTitle: frontMatterModal === 'toc',
            hideFromToc: true,
            startOnNewPage: true,
          },
        };
        
        // Add initial content based on front matter type with proper styling
        if (frontMatterModal === 'dedication') {
          newChapter.doc = {
            type: 'doc',
            blocks: [
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: frontMatterContent.dedication.text, marks: { italic: true } }], align: 'center' },
            ],
          };
        } else if (frontMatterModal === 'prologue') {
          newChapter.doc = {
            type: 'doc',
            blocks: [{ type: 'paragraph', spans: [{ text: 'Begin your prologue here...' }] }],
          };
        } else if (frontMatterModal === 'epilogue') {
          newChapter.doc = {
            type: 'doc',
            blocks: [{ type: 'paragraph', spans: [{ text: 'Begin your epilogue here...' }] }],
          };
        } else if (frontMatterModal === 'copyright') {
          newChapter.doc = {
            type: 'doc',
            blocks: [
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: `Copyright © ${frontMatterContent.copyright.year} ${currentBook.author || 'Author Name'}` }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: 'All rights reserved.' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: 'No part of this book may be reproduced in any form without permission in writing from the publisher.' }], align: 'center' },
            ],
          };
        } else if (frontMatterModal === 'title') {
          const subtitle = frontMatterContent.title.subtitle || 'A Novel';
          newChapter.doc = {
            type: 'doc',
            blocks: [
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '———' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'heading', level: 2, spans: [{ text: currentBook.title }], align: 'center' },
              { type: 'paragraph', spans: [{ text: subtitle, marks: { italic: true } }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '———' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: `by ${currentBook.author || 'Author Name'}` }], align: 'center' },
            ],
          };
        }
        
        await persistence.saveChapter(newChapter);
        
        // Add to beginning of chapter order for front matter
        const newOrder = [newChapter.id, ...currentBook.chapterOrder];
        await persistence.updateBookChapterOrder(currentBook.id, newOrder);
        
        await loadChapters(currentBook.id);
        selectChapter(newChapter.id);
      } else {
        // Update existing front matter chapter with new template content
        let newDoc = existingChapter.doc;
        const subtitle = frontMatterContent.title.subtitle || 'A Novel';
        
        // Generate new content based on template selection with proper styling
        if (frontMatterModal === 'dedication') {
          newDoc = {
            type: 'doc',
            blocks: [
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
              { type: 'paragraph', spans: [{ text: frontMatterContent.dedication.text, marks: { italic: true } }], align: 'center' },
            ],
          };
        } else if (frontMatterModal === 'prologue') {
          newDoc = {
            type: 'doc',
            blocks: [{ type: 'paragraph', spans: [{ text: 'Begin your prologue here...' }] }],
          };
        } else if (frontMatterModal === 'epilogue') {
          newDoc = {
            type: 'doc',
            blocks: [{ type: 'paragraph', spans: [{ text: 'Begin your epilogue here...' }] }],
          };
        } else if (frontMatterModal === 'copyright') {
          // Different copyright templates - all centered
          if (tempSelection === 'minimal') {
            newDoc = {
              type: 'doc',
              blocks: [
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: `© ${frontMatterContent.copyright.year} ${currentBook.author || 'Author Name'}` }], align: 'center' },
              ],
            };
          } else if (tempSelection === 'standard-fiction') {
            newDoc = {
              type: 'doc',
              blocks: [
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: `Copyright © ${frontMatterContent.copyright.year} ${currentBook.author || 'Author Name'}` }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: 'All rights reserved.' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: 'No part of this book may be reproduced in any form without permission in writing from the publisher.' }], align: 'center' },
              ],
            };
          } else {
            newDoc = {
              type: 'doc',
              blocks: [
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: `Copyright © ${frontMatterContent.copyright.year} ${currentBook.author || 'Author Name'}` }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: 'All rights reserved.' }], align: 'center' },
              ],
            };
          }
        } else if (frontMatterModal === 'title') {
          // Different title page templates - all centered
          if (tempSelection === 'minimal') {
            newDoc = {
              type: 'doc',
              blocks: [
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'heading', level: 2, spans: [{ text: currentBook.title }], align: 'center' },
              ],
            };
          } else if (tempSelection === 'elegant') {
            newDoc = {
              type: 'doc',
              blocks: [
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '✦' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'heading', level: 2, spans: [{ text: currentBook.title }], align: 'center' },
                { type: 'paragraph', spans: [{ text: subtitle, marks: { italic: true } }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '✦' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: `by ${currentBook.author || 'Author Name'}` }], align: 'center' },
              ],
            };
          } else {
            // Classic template (default)
            newDoc = {
              type: 'doc',
              blocks: [
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '———' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'heading', level: 2, spans: [{ text: currentBook.title }], align: 'center' },
                { type: 'paragraph', spans: [{ text: subtitle, marks: { italic: true } }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '———' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: '' }], align: 'center' },
                { type: 'paragraph', spans: [{ text: `by ${currentBook.author || 'Author Name'}` }], align: 'center' },
              ],
            };
          }
        }
        
        // Update the existing chapter
        await updateChapter({
          ...existingChapter,
          doc: newDoc,
        });
        
        selectChapter(existingChapter.id);
      }
      
      closeFrontMatterModal();
    }
  };

  // Close modal
  const closeFrontMatterModal = () => {
    setFrontMatterModal(null);
    setFrontMatterMode('select');
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = chapters.findIndex((c) => c.id === active.id);
      const newIndex = chapters.findIndex((c) => c.id === over.id);
      const newOrder = arrayMove(chapters.map((c) => c.id), oldIndex, newIndex);
      reorderChapters(newOrder);
    }
  };

  // Chapter export handlers
  const handleExportChapterText = () => {
    if (currentChapter) {
      exportChapterAsText(currentChapter);
      setShowChapterMenu(false);
      setShowExportSubmenu(false);
    }
  };

  const handleExportChapterJson = () => {
    if (currentChapter) {
      exportChapterAsJson(currentChapter);
      setShowChapterMenu(false);
      setShowExportSubmenu(false);
    }
  };

  const handleExportChapterHtml = () => {
    if (currentChapter) {
      exportChapterAsHtml(currentChapter);
      setShowChapterMenu(false);
      setShowExportSubmenu(false);
    }
  };

  const handleExportChapterDocx = async () => {
    if (currentChapter) {
      await exportChapterAsDocx(currentChapter);
      setShowChapterMenu(false);
      setShowExportSubmenu(false);
    }
  };

  const handleExportChapterPdf = () => {
    if (currentChapter) {
      exportChapterAsPdf(currentChapter);
      setShowChapterMenu(false);
      setShowExportSubmenu(false);
    }
  };

  const handleExportChapterEpub = async () => {
    if (currentChapter) {
      await exportChapterAsEpub(currentChapter);
      setShowChapterMenu(false);
      setShowExportSubmenu(false);
    }
  };

  // Duplicate chapter handler
  const handleDuplicateChapter = async () => {
    if (!currentChapter || !currentBook) return;
    
    try {
      const duplicatedChapter = {
        ...createNewChapter(currentBook.id, `${currentChapter.title} (Copy)`),
        doc: JSON.parse(JSON.stringify(currentChapter.doc)), // Deep clone the document
        options: { ...currentChapter.options },
      };
      
      await persistence.saveChapter(duplicatedChapter);
      
      // Insert after current chapter in order
      const currentIndex = currentBook.chapterOrder.indexOf(currentChapter.id);
      const newOrder = [...currentBook.chapterOrder];
      newOrder.splice(currentIndex + 1, 0, duplicatedChapter.id);
      await persistence.updateBookChapterOrder(currentBook.id, newOrder);
      
      await loadChapters(currentBook.id);
      selectChapter(duplicatedChapter.id);
      setShowChapterMenu(false);
    } catch (err) {
      console.error('Failed to duplicate chapter:', err);
    }
  };

  // Chapter import handler
  const handleImportChapter = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentBook) return;

    try {
      const chapter = await importChapterFromFile(file, currentBook.id);
      await persistence.saveChapter(chapter);
      
      // Update book's chapter order
      const newOrder = [...currentBook.chapterOrder, chapter.id];
      await persistence.updateBookChapterOrder(currentBook.id, newOrder);
      
      // Reload chapters to reflect the new chapter
      await loadChapters(currentBook.id);
      selectChapter(chapter.id);
      
      setShowChapterMenu(false);
    } catch (err) {
      console.error('Failed to import chapter:', err);
      alert('Failed to import chapter. Please check the file format.');
    }
    
    // Reset file input
    if (chapterFileInputRef.current) {
      chapterFileInputRef.current.value = '';
    }
  };

  const handleUpdateGoals = async (newGoals: GoalSettings) => {
    if (currentBook) {
      await updateBook({ ...currentBook, goals: newGoals });
    }
  };

  // Open chapter settings modal
  const openChapterSettings = () => {
    if (currentChapter) {
      setChapterSettings({
        hideTitle: currentChapter.options.hideTitle,
        hideFromToc: currentChapter.options.hideFromToc,
        startOnNewPage: currentChapter.options.startOnNewPage,
        notes: (currentChapter as any).notes || '',
      });
      setShowChapterSettings(true);
      setShowChapterMenu(false);
    }
  };

  // Save chapter settings
  const saveChapterSettings = async () => {
    if (currentChapter) {
      await updateChapter({
        ...currentChapter,
        options: {
          hideTitle: chapterSettings.hideTitle,
          hideFromToc: chapterSettings.hideFromToc,
          startOnNewPage: chapterSettings.startOnNewPage,
        },
        notes: chapterSettings.notes,
      } as any);
      setShowChapterSettings(false);
    }
  };

  // Calculate reading time (average 200 words per minute)
  const readingTimeMinutes = Math.max(1, Math.ceil(liveWordCount / 200));

  // Calculate word counts
  const chapterWordCount = currentChapter ? countWordsInDoc(currentChapter.doc) : 0;
  const totalWordCount = useMemo(() => 
    chapters.reduce((sum, ch) => sum + countWordsInDoc(ch.doc), 0),
    [chapters]
  );

  // Generate preview HTML with live content support
  const previewHtml = useMemo(() => {
    if (!currentChapter || !currentTheme) return '';
    const content = blockDocToHtml(currentChapter.doc, currentTheme, { forPrint: false, includeStyles: false });
    const title = currentChapter.options.hideTitle ? '' : `<h2 style="text-align:center;font-size:1.2em;margin-bottom:0.8em;font-weight:bold">${currentChapter.title}</h2>`;
    return title + content;
  }, [currentChapter, currentTheme]);

  // Generate live preview with title - apply basic styling to TipTap HTML
  const livePreviewHtml = useMemo(() => {
    if (!currentChapter || !liveHtmlContent) return '';
    const title = currentChapter.options.hideTitle ? '' : `<h2 style="text-align:center;font-size:1.2em;margin-bottom:0.8em;font-weight:bold">${currentChapter.title}</h2>`;
    // Add basic paragraph styling to TipTap HTML
    const styledContent = liveHtmlContent
      .replace(/<p>/g, '<p style="margin: 0; text-indent: 1.5em;">')
      .replace(/<h2>/g, '<h2 style="font-size: 1.3em; margin: 1em 0 0.5em 0; font-weight: bold;">')
      .replace(/<h3>/g, '<h3 style="font-size: 1.1em; margin: 1em 0 0.5em 0; font-weight: bold;">');
    return title + styledContent;
  }, [currentChapter, liveHtmlContent]);


  const currentDeviceConfig = PREVIEW_DEVICES.find(d => d.id === previewDevice) || PREVIEW_DEVICES[0];

  return (
    <div className={`flex h-full bg-white relative ${focusMode ? 'focus-mode' : ''}`}>
      {/* Left Sidebar - Chapters */}
      {!focusMode && (
      <div className="w-56 bg-slate-50 border-r border-slate-200 flex flex-col">
        {/* Mini Book Cover */}
        {currentBook?.coverUrl && (
          <div className="p-3 border-b border-slate-200 flex justify-center">
            <Image
              src={currentBook.coverUrl}
              alt={currentBook.title}
              width={80}
              height={96}
              className="max-h-24 w-auto rounded-lg shadow-md object-contain"
              unoptimized
            />
          </div>
        )}
        
        {/* Front Matter Section */}
        <div className="p-3 border-b border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Front Matter</div>
          <div className="space-y-1">
            {(() => {
              const frontMatterItems = [
                { type: 'title-page', label: 'Title Page', icon: FileText, modalType: 'title' as const },
                { type: 'copyright', label: 'Copyright', icon: Copyright, modalType: 'copyright' as const },
                { type: 'dedication', label: 'Dedication', icon: FileText, modalType: 'dedication' as const },
                { type: 'prologue', label: 'Prologue', icon: FileText, modalType: 'prologue' as const },
                { type: 'toc', label: 'Table of Contents', icon: List, modalType: 'toc' as const },
              ];
              
              return frontMatterItems.map(item => {
                const existingChapter = chapters.find(c => c.chapterType === item.type);
                const Icon = item.icon;
                
                return (
                  <div key={item.type} className="flex items-center gap-1">
                    <button 
                      onClick={() => existingChapter ? selectChapter(existingChapter.id) : openFrontMatterModal(item.modalType)}
                      className={`flex items-center gap-2 flex-1 px-2 py-1.5 text-sm rounded-l transition-colors ${
                        existingChapter && currentChapter?.id === existingChapter.id
                          ? 'bg-teal-100 text-teal-700'
                          : existingChapter
                          ? 'text-slate-700 hover:bg-slate-100'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <Icon size={14} className={existingChapter ? 'text-teal-500' : 'text-slate-400'} />
                      <span className="flex-1 text-left">{item.label}</span>
                      {existingChapter && <Check size={12} className="text-teal-500" />}
                    </button>
                    {existingChapter && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openFrontMatterModal(item.modalType);
                        }}
                        className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-slate-100 rounded-r transition-colors"
                        title="Change template"
                      >
                        <Edit2 size={12} />
                      </button>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        </div>

        {/* Back Matter Section */}
        <div className="p-3 border-b border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Back Matter</div>
          <div className="space-y-1">
            {(() => {
              const existingEpilogue = chapters.find(c => c.chapterType === 'epilogue');
              return (
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => existingEpilogue ? selectChapter(existingEpilogue.id) : openFrontMatterModal('epilogue')}
                    className={`flex items-center gap-2 flex-1 px-2 py-1.5 text-sm rounded-l transition-colors ${
                      existingEpilogue && currentChapter?.id === existingEpilogue.id
                        ? 'bg-teal-100 text-teal-700'
                        : existingEpilogue
                        ? 'text-slate-700 hover:bg-slate-100'
                        : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    <FileText size={14} className={existingEpilogue ? 'text-teal-500' : 'text-slate-400'} />
                    <span className="flex-1 text-left">Epilogue</span>
                    {existingEpilogue && <Check size={12} className="text-teal-500" />}
                  </button>
                  {existingEpilogue && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openFrontMatterModal('epilogue');
                      }}
                      className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-slate-100 rounded-r transition-colors"
                      title="Change template"
                    >
                      <Edit2 size={12} />
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        </div>

        {/* Body Section Header */}
        <div className="px-3 py-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Body</span>
        </div>

        {/* Chapters List - only show regular chapters */}
        <div className="flex-1 overflow-y-auto px-2">
          {(() => {
            const regularChapters = chapters.filter(c => !c.chapterType || c.chapterType === 'chapter');
            
            if (regularChapters.length === 0) {
              return (
                <div className="text-center py-6 text-slate-400 text-sm">
                  No chapters yet
                </div>
              );
            }
            
            return (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={regularChapters.map((c) => c.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-0.5">
                    {regularChapters.map((chapter, index) => (
                      <SortableChapterItem
                        key={chapter.id}
                        chapter={chapter}
                        index={index}
                        isActive={chapter.id === currentChapter?.id}
                        onSelect={() => selectChapter(chapter.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            );
          })()}
        </div>

        {/* Add Chapter Button */}
        <div className="p-3 border-t border-slate-200">
          <div className="flex items-center gap-1">
            <button
              onClick={handleCreateChapter}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors text-sm font-medium"
            >
              <Plus size={16} />
              Add new chapter
            </button>
            <button 
              onClick={() => setShowChapterMenu(!showChapterMenu)}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <MoreVertical size={16} />
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {currentChapter ? (
          <ErrorBoundary fallbackMessage="The editor encountered an error. Your work has been auto-saved.">
            <TiptapEditor
              chapter={currentChapter}
              onUpdate={(chapter) => {
                updateChapter(chapter);
                setLastSavedAt(new Date());
              }}
              onWordCountChange={setLiveWordCount}
              onCharacterCountChange={setLiveCharCount}
              onContentChange={setLiveHtmlContent}
              onSaveStateChange={setIsSaving}
            />
          </ErrorBoundary>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white">
            <div className="text-center">
              <FileText className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-slate-500 mb-4">
                {chapters.length === 0
                  ? 'Create your first chapter to start writing'
                  : 'Select a chapter to edit'}
              </p>
              {chapters.length === 0 && (
                <button
                  onClick={handleCreateChapter}
                  className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
                >
                  Create Chapter
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bottom Status Bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-white border-t border-slate-200 text-sm">
          <div className="flex items-center gap-4 text-slate-500">
            <div className="flex items-center gap-2">
              {isSaving ? (
                <>
                  <Loader2 size={14} className="text-blue-500 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check size={14} className="text-green-500" />
                  <span>
                    Saved{lastSavedAt && (
                      <span className="text-slate-400 ml-1">
                        {lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </span>
                </>
              )}
            </div>
            {currentChapter && (
              <button
                onClick={openChapterSettings}
                className="flex items-center gap-1.5 text-slate-500 hover:text-teal-600 transition-colors"
                title="Chapter Settings"
              >
                <Settings size={14} />
                <span className="hidden sm:inline">Settings</span>
              </button>
            )}
            <button
              onClick={() => setShowKeyboardShortcuts(true)}
              className="flex items-center gap-1.5 text-slate-500 hover:text-teal-600 transition-colors"
              title="Keyboard Shortcuts (Ctrl+/)"
            >
              <Keyboard size={14} />
              <span className="hidden sm:inline">Shortcuts</span>
            </button>
          </div>
          <div className="flex items-center gap-3">
            {/* Timer with settings dropdown */}
            <div className="relative">
              <div className="flex items-center">
                <button 
                  onClick={() => setTimerActive(!timerActive)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-l transition-colors ${
                    timerActive ? 'bg-teal-100 text-teal-700' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {timerActive ? <Pause size={14} /> : <Play size={14} />}
                  {formatTime(timerSeconds)}
                </button>
                <button
                  onClick={resetTimer}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  title="Reset Timer"
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  onClick={() => setShowTimerSettings(!showTimerSettings)}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-r transition-colors"
                  title="Timer Settings"
                >
                  <Clock size={14} />
                </button>
              </div>
              
              {/* Timer Settings Dropdown */}
              {showTimerSettings && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setShowTimerSettings(false)} />
                  <div className="absolute bottom-full right-0 mb-2 w-56 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-40">
                    <div className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wide">Presets</div>
                    <div className="flex flex-wrap gap-1 px-3 py-2">
                      {TIMER_PRESETS.map((preset) => (
                        <button
                          key={preset.minutes}
                          onClick={() => setTimerPreset(preset.minutes)}
                          className={`px-2 py-1 text-xs rounded transition-colors ${
                            timerDuration === preset.minutes
                              ? 'bg-teal-500 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-slate-200 my-1" />
                    <div className="px-3 py-2">
                      <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Custom Time</div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          max="180"
                          value={customTimerMinutes}
                          onChange={(e) => setCustomTimerMinutes(parseInt(e.target.value) || 1)}
                          className="w-16 px-2 py-1 text-sm border border-slate-300 rounded focus:border-teal-500 focus:outline-none"
                        />
                        <span className="text-xs text-slate-500">minutes</span>
                        <button
                          onClick={applyCustomTimer}
                          className="px-2 py-1 text-xs bg-teal-500 text-white rounded hover:bg-teal-600 transition-colors"
                        >
                          Set
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
            <button 
              onClick={() => setFocusMode(!focusMode)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded transition-colors ${
                focusMode ? 'bg-purple-100 text-purple-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
              title={focusMode ? 'Exit Focus Mode' : 'Enter Focus Mode'}
            >
              {focusMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              {focusMode ? 'Exit Focus' : 'Focus'}
            </button>
            <button 
              onClick={() => {
                // Convert current chapter to plain text for zen mode
                if (currentChapter) {
                  const plainText = currentChapter.doc.blocks.map(block => {
                    if (block.type === 'paragraph' || block.type === 'heading') {
                      return block.spans.map(s => s.text).join('');
                    }
                    if (block.type === 'sceneBreak') {
                      return '* * *';
                    }
                    return '';
                  }).join('\n\n');
                  setZenModeContent(plainText);
                }
                setZenMode(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded transition-colors text-slate-600 hover:bg-indigo-100 hover:text-indigo-700"
              title="Enter Zen Mode - Full immersive writing experience"
            >
              <Maximize2 size={14} />
              Zen
            </button>
            <button 
              onClick={() => setShowTemplatePicker(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded transition-colors text-slate-600 hover:bg-amber-100 hover:text-amber-700"
              title="Insert a template"
            >
              <FileText size={14} />
              Templates
            </button>
            <div className="flex items-center gap-3 text-slate-600 bg-slate-100 px-3 py-1 rounded">
              <span title="Word count">{liveWordCount || chapterWordCount} words</span>
              {appSettings.showCharacterCount && (
                <>
                  <span className="text-slate-300">|</span>
                  <span title="Character count">{liveCharCount} chars</span>
                </>
              )}
              <span className="text-slate-300">|</span>
              <span title="Reading time" className="flex items-center gap-1">
                <BookOpen size={12} />
                {readingTimeMinutes} min
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Combined Right Panel - Previewer & Goals */}
      {showRightPanel && !focusMode && (
        <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full">
          {/* Panel Header with Tabs */}
          <div className="flex items-center justify-between px-2 py-2 border-b border-slate-200">
            <div className="flex">
              <button
                onClick={() => setRightPanelTab('preview')}
                className={`px-3 py-1.5 text-sm font-medium rounded-l transition-colors ${
                  rightPanelTab === 'preview'
                    ? 'bg-teal-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Eye size={14} className="inline mr-1" />
                Preview
              </button>
              <button
                onClick={() => setRightPanelTab('goals')}
                className={`px-3 py-1.5 text-sm font-medium rounded-r transition-colors ${
                  rightPanelTab === 'goals'
                    ? 'bg-teal-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Target size={14} className="inline mr-1" />
                Goals
              </button>
            </div>
            <button 
              onClick={() => setShowRightPanel(false)}
              className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Preview Tab Content */}
          {rightPanelTab === 'preview' && (
            <>
              {/* Device & Font Selectors */}
              <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-200">
                <select
                  value={previewDevice}
                  onChange={(e) => setPreviewDevice(e.target.value as 'ipad' | 'kindle' | 'phone')}
                  className="flex-1 px-2 py-1.5 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
                >
                  {PREVIEW_DEVICES.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <select
                  value={previewFont}
                  onChange={(e) => setPreviewFont(e.target.value)}
                  className="flex-1 px-2 py-1.5 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
                >
                  {PREVIEW_FONTS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              {/* Device Preview */}
              <div className="flex-1 flex items-center justify-center p-4 bg-slate-50 overflow-hidden">
                {currentChapter ? (
                  <div
                    className={`bg-white shadow-xl overflow-hidden ${
                      previewDevice === 'kindle'
                        ? 'rounded-2xl border-[12px] border-slate-800'
                        : previewDevice === 'phone'
                        ? 'rounded-3xl border-[8px] border-slate-800'
                        : 'rounded-xl border-[10px] border-slate-300'
                    }`}
                    style={{
                      width: currentDeviceConfig.width,
                      height: currentDeviceConfig.height,
                      backgroundColor: previewDevice === 'kindle' ? '#f5f5dc' : 'white',
                    }}
                  >
                    <div 
                      className="h-full overflow-auto p-3 text-[10px] leading-relaxed"
                      style={{ fontFamily: previewFont }}
                      dangerouslySetInnerHTML={{ __html: livePreviewHtml || previewHtml }}
                    />
                  </div>
                ) : (
                  <div className="text-center text-slate-400 text-sm">
                    <Eye size={32} className="mx-auto mb-2 opacity-50" />
                    Select a chapter to preview
                  </div>
                )}
              </div>

              {/* Chapter Navigation */}
              <div className="flex items-center justify-center gap-4 px-4 py-3 border-t border-slate-200">
                <button
                  onClick={() => {
                    const idx = chapters.findIndex(c => c.id === currentChapter?.id);
                    if (idx > 0) selectChapter(chapters[idx - 1].id);
                  }}
                  disabled={!currentChapter || chapters.findIndex(c => c.id === currentChapter?.id) <= 0}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-teal-600 border border-teal-300 rounded hover:bg-teal-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>
                <button
                  onClick={() => {
                    const idx = chapters.findIndex(c => c.id === currentChapter?.id);
                    if (idx < chapters.length - 1) selectChapter(chapters[idx + 1].id);
                  }}
                  disabled={!currentChapter || chapters.findIndex(c => c.id === currentChapter?.id) >= chapters.length - 1}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-teal-600 border border-teal-300 rounded hover:bg-teal-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </>
          )}

          {/* Goals Tab Content */}
          {rightPanelTab === 'goals' && currentBook && (
            <div className="flex-1 overflow-y-auto">
              {/* Book Progress */}
              <div className="p-4 border-b border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Book Progress</span>
                  <button
                    onClick={() => setIsEditingGoals(!isEditingGoals)}
                    className="p-1 text-slate-400 hover:text-teal-500 rounded transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>
                
                {/* Progress Circle */}
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-20">
                    <svg className="w-20 h-20 transform -rotate-90">
                      <circle cx="40" cy="40" r="36" stroke="#e2e8f0" strokeWidth="6" fill="none" />
                      <circle
                        cx="40" cy="40" r="36"
                        stroke="#14b8a6"
                        strokeWidth="6"
                        fill="none"
                        strokeDasharray={`${(totalWordCount / currentBook.goals.manuscriptWordTarget) * 226} 226`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-lg font-bold text-slate-800">
                        {Math.round((totalWordCount / currentBook.goals.manuscriptWordTarget) * 100)}%
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-600">
                      {totalWordCount.toLocaleString()} / {currentBook.goals.manuscriptWordTarget.toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-400">
                      {(currentBook.goals.manuscriptWordTarget - totalWordCount).toLocaleString()} words remaining
                    </div>
                  </div>
                </div>

                {/* Edit Goals Form */}
                {isEditingGoals && editedGoals && (
                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Book Target (words)</label>
                      <input
                        type="number"
                        value={editedGoals.manuscriptWordTarget}
                        onChange={(e) => setEditedGoals({ ...editedGoals, manuscriptWordTarget: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Daily Target (words)</label>
                      <input
                        type="number"
                        value={editedGoals.dailyWordTarget}
                        onChange={(e) => setEditedGoals({ ...editedGoals, dailyWordTarget: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={() => {
                        handleUpdateGoals(editedGoals);
                        setIsEditingGoals(false);
                      }}
                      className="w-full px-3 py-2 bg-teal-500 text-white rounded text-sm hover:bg-teal-600 transition-colors"
                    >
                      Save Goals
                    </button>
                  </div>
                )}
              </div>

              {/* Daily Progress */}
              <div className="p-4 border-b border-slate-200">
                <div className="flex items-center gap-2 mb-2">
                  <Flame size={14} className="text-orange-500" />
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Today&apos;s Progress</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2 mb-2">
                  <div 
                    className="bg-teal-500 h-2 rounded-full transition-all"
                    style={{ width: `${Math.min((liveWordCount / currentBook.goals.dailyWordTarget) * 100, 100)}%` }}
                  />
                </div>
                <div className="text-sm text-slate-600">
                  {liveWordCount} / {currentBook.goals.dailyWordTarget} words
                </div>
              </div>

              {/* Writing Days */}
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar size={14} className="text-slate-500" />
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Writing Days</span>
                </div>
                <div className="flex gap-1">
                  {DAYS.map((day, idx) => (
                    <div
                      key={day}
                      className={`flex-1 py-2 text-center text-xs font-medium rounded ${
                        currentBook.goals.writingDays?.includes(idx)
                          ? 'bg-teal-100 text-teal-700'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {day[0]}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Toggle Right Panel Button (when hidden) */}
      {!showRightPanel && !focusMode && (
        <button
          onClick={() => setShowRightPanel(true)}
          className="absolute right-4 top-4 p-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:bg-slate-50 transition-colors"
          title="Show Panel"
        >
          <Eye size={18} className="text-slate-600" />
        </button>
      )}

      {/* Front Matter Modal */}
      {frontMatterModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[85vh] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold text-slate-800">
                  {frontMatterModal === 'title' && 'Title Page'}
                  {frontMatterModal === 'copyright' && 'Copyright Page'}
                  {frontMatterModal === 'toc' && 'Table of Contents'}
                  {frontMatterModal === 'dedication' && 'Dedication'}
                  {frontMatterModal === 'prologue' && 'Prologue'}
                  {frontMatterModal === 'epilogue' && 'Epilogue'}
                </h2>
                <span className={`px-2 py-0.5 text-xs rounded-full ${frontMatterMode === 'edit' ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700'}`}>
                  {frontMatterMode === 'edit' ? 'Editing' : 'Select Template'}
                </span>
              </div>
              <button
                onClick={() => setFrontMatterModal(null)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[65vh]">
              {/* TITLE PAGE EDIT MODE */}
              {frontMatterModal === 'title' && frontMatterMode === 'edit' && (
                <div className="space-y-6">
                  {/* Live Preview */}
                  <div className="flex gap-6">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Preview</h3>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 min-h-[300px] flex items-center justify-center">
                        <div className="bg-white shadow-lg rounded p-8 w-64 h-80 flex flex-col items-center justify-center text-center">
                          {tempSelection === 'classic' && (
                            <>
                              <div className="w-16 h-0.5 bg-slate-300 mb-4" />
                              <div className="text-lg font-serif font-bold text-slate-800">{currentBook?.title || 'Book Title'}</div>
                              <div className="text-sm text-slate-500 italic mt-2">{frontMatterContent.title.subtitle || 'A Subtitle'}</div>
                              <div className="w-12 h-0.5 bg-slate-300 my-4" />
                              <div className="text-sm text-slate-600">by {currentBook?.author || 'Author Name'}</div>
                            </>
                          )}
                          {tempSelection === 'modern' && (
                            <div className="flex flex-col items-center justify-end h-full pb-8">
                              <div className="text-xl font-sans font-black text-slate-800 tracking-widest">{currentBook?.title?.toUpperCase() || 'TITLE'}</div>
                              <div className="text-xs text-slate-500 tracking-wider mt-4">{currentBook?.author?.toUpperCase() || 'AUTHOR NAME'}</div>
                            </div>
                          )}
                          {tempSelection === 'literary' && (
                            <div className="flex flex-col items-start justify-center h-full text-left w-full px-4">
                              <div className="text-lg font-serif font-bold text-slate-800">{currentBook?.title || 'Book Title'}</div>
                              <div className="text-sm text-slate-500 italic">A Novel</div>
                              <div className="w-10 h-0.5 bg-slate-400 my-3" />
                              <div className="text-sm text-slate-600">{currentBook?.author || 'Author Name'}</div>
                            </div>
                          )}
                          {(!tempSelection || !['classic', 'modern', 'literary', 'bold', 'elegant', 'split'].includes(tempSelection)) && (
                            <div className="text-slate-400 text-sm">Select a template to preview</div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="w-72">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Edit Content</h3>
                      <div className="space-y-4">
                        {/* Cover Image Upload */}
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Book Cover</label>
                          {frontMatterContent.title.coverImage ? (
                            <div className="relative">
                              <Image 
                                src={frontMatterContent.title.coverImage} 
                                alt="Book cover" 
                                width={288}
                                height={128}
                                className="w-full h-32 object-cover rounded border border-slate-200"
                                unoptimized
                              />
                              <button
                                onClick={() => setFrontMatterContent(prev => ({ ...prev, title: { ...prev.title, coverImage: '' } }))}
                                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ) : (
                            <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-teal-400 hover:bg-slate-50 transition-colors">
                              <Upload size={20} className="text-slate-400 mb-1" />
                              <span className="text-xs text-slate-500">Upload cover image</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleCoverUpload}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Book Title</label>
                          <div className="text-sm text-slate-700 bg-slate-100 px-3 py-2 rounded">{currentBook?.title || 'Untitled'}</div>
                          <p className="text-[10px] text-slate-400 mt-1">Edit in book details</p>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Subtitle (optional)</label>
                          <input
                            type="text"
                            value={frontMatterContent.title.subtitle}
                            onChange={(e) => setFrontMatterContent(prev => ({ ...prev, title: { ...prev.title, subtitle: e.target.value } }))}
                            placeholder="A Novel"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:border-teal-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Author</label>
                          <div className="text-sm text-slate-700 bg-slate-100 px-3 py-2 rounded">{currentBook?.author || 'Not set'}</div>
                          <p className="text-[10px] text-slate-400 mt-1">Edit in book details</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-4">
                    <button
                      type="button"
                      onClick={switchToTemplateSelection}
                      className="text-sm text-teal-600 hover:text-teal-700 font-medium"
                    >
                      ← Change Template
                    </button>
                  </div>
                </div>
              )}
              
              {/* TITLE PAGE TEMPLATE SELECTION */}
              {frontMatterModal === 'title' && frontMatterMode === 'select' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">Choose a title page template for your book:</p>
                  <div className="grid grid-cols-3 gap-4">
                    {/* Classic Centered */}
                    <button 
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleTemplateSelect('classic'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'classic' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-32 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-center">
                        <div className="w-12 h-0.5 bg-slate-300 mb-2" />
                        <div className="text-[8px] font-serif font-bold text-slate-700 text-center">BOOK TITLE</div>
                        <div className="text-[6px] text-slate-500 italic mt-1">A Subtitle</div>
                        <div className="w-8 h-0.5 bg-slate-300 my-2" />
                        <div className="text-[6px] text-slate-600">by Author Name</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'classic' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Classic Centered</div>
                    </button>
                    
                    {/* Modern Minimal */}
                    <button 
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleTemplateSelect('modern'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'modern' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-32 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-end">
                        <div className="text-[10px] font-sans font-black text-slate-800 tracking-widest">TITLE</div>
                        <div className="text-[5px] text-slate-500 tracking-wider mt-2">AUTHOR NAME</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'modern' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Modern Minimal</div>
                    </button>
                    
                    {/* Left Literary */}
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('literary'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'literary' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-32 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-start justify-center">
                        <div className="text-[9px] font-serif font-bold text-slate-700">Book Title</div>
                        <div className="text-[6px] text-slate-500 italic">A Novel</div>
                        <div className="w-6 h-0.5 bg-slate-400 my-2" />
                        <div className="text-[6px] text-slate-600">Author Name</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'literary' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Left Literary</div>
                    </button>
                    
                    {/* Bold Statement */}
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('bold'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'bold' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-32 bg-slate-800 border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-center">
                        <div className="text-[10px] font-sans font-black text-white tracking-wide">TITLE</div>
                        <div className="text-[5px] text-teal-400 mt-1">SUBTITLE HERE</div>
                        <div className="text-[5px] text-slate-400 mt-3">by Author</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'bold' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Bold Statement</div>
                    </button>
                    
                    {/* Elegant Script */}
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('elegant'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'elegant' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-32 bg-amber-50 border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-center">
                        <div className="text-[10px] font-serif italic text-amber-800">Book Title</div>
                        <div className="text-[5px] text-amber-600 mt-1">✦ ✦ ✦</div>
                        <div className="text-[6px] text-amber-700 mt-2">Author Name</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'elegant' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Elegant Script</div>
                    </button>
                    
                    {/* Split Modern */}
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('split'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'split' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-32 bg-white border border-slate-200 rounded mb-2 flex overflow-hidden">
                        <div className="w-1/3 bg-teal-500" />
                        <div className="flex-1 p-2 flex flex-col justify-center">
                          <div className="text-[8px] font-sans font-bold text-slate-800">BOOK</div>
                          <div className="text-[8px] font-sans font-bold text-teal-500">TITLE</div>
                          <div className="text-[5px] text-slate-500 mt-1">Author Name</div>
                        </div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'split' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Split Modern</div>
                    </button>
                  </div>
                </div>
              )}

              {/* COPYRIGHT EDIT MODE */}
              {frontMatterModal === 'copyright' && frontMatterMode === 'edit' && (
                <div className="space-y-6">
                  <div className="flex gap-6">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Preview</h3>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 min-h-[280px] flex items-center justify-center">
                        <div className="bg-white shadow-lg rounded p-6 w-72 text-center text-[10px] text-slate-600 leading-relaxed font-mono">
                          <p className="mb-2">Copyright © {frontMatterContent.copyright.year} {currentBook?.author || 'Author Name'}</p>
                          <p className="mb-2">All rights reserved.</p>
                          {frontMatterContent.copyright.publisher && (
                            <p className="mb-2">Published by {frontMatterContent.copyright.publisher}</p>
                          )}
                          {frontMatterContent.copyright.isbn && (
                            <p className="mb-2">ISBN: {frontMatterContent.copyright.isbn}</p>
                          )}
                          <p className="mt-4 text-[9px]">No part of this book may be reproduced in any form without permission in writing from the publisher.</p>
                        </div>
                      </div>
                    </div>
                    <div className="w-64">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Edit Content</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Copyright Year</label>
                          <input
                            type="text"
                            value={frontMatterContent.copyright.year}
                            onChange={(e) => setFrontMatterContent(prev => ({ ...prev, copyright: { ...prev.copyright, year: e.target.value } }))}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:border-teal-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Publisher (optional)</label>
                          <input
                            type="text"
                            value={frontMatterContent.copyright.publisher}
                            onChange={(e) => setFrontMatterContent(prev => ({ ...prev, copyright: { ...prev.copyright, publisher: e.target.value } }))}
                            placeholder="Publisher Name"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:border-teal-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">ISBN (optional)</label>
                          <input
                            type="text"
                            value={frontMatterContent.copyright.isbn}
                            onChange={(e) => setFrontMatterContent(prev => ({ ...prev, copyright: { ...prev.copyright, isbn: e.target.value } }))}
                            placeholder="978-0-000-00000-0"
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:border-teal-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-4">
                    <button type="button" onClick={switchToTemplateSelection} className="text-sm text-teal-600 hover:text-teal-700 font-medium">
                      ← Change Template
                    </button>
                  </div>
                </div>
              )}

              {/* COPYRIGHT TEMPLATE SELECTION */}
              {frontMatterModal === 'copyright' && frontMatterMode === 'select' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">Choose a copyright format:</p>
                  <div className="space-y-3">
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('standard-fiction'); }}
                      className={`w-full p-4 border-2 rounded-lg transition-colors text-left ${tempSelection === 'standard-fiction' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className={`text-sm font-medium mb-2 ${tempSelection === 'standard-fiction' ? 'text-teal-600' : 'text-slate-700'}`}>Standard Fiction</div>
                      <div className="text-[10px] text-slate-500 font-mono bg-slate-50 p-3 rounded border">
                        Copyright © 2024 Author Name<br/>
                        All rights reserved.<br/><br/>
                        No part of this publication may be reproduced, distributed, or transmitted in any form...<br/><br/>
                        This is a work of fiction. Names, characters, places, and incidents either are the product of the authors imagination...
                      </div>
                    </button>
                    
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('standard-nonfiction'); }}
                      className={`w-full p-4 border-2 rounded-lg transition-colors text-left ${tempSelection === 'standard-nonfiction' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className={`text-sm font-medium mb-2 ${tempSelection === 'standard-nonfiction' ? 'text-teal-600' : 'text-slate-700'}`}>Standard Non-Fiction</div>
                      <div className="text-[10px] text-slate-500 font-mono bg-slate-50 p-3 rounded border">
                        Copyright © 2024 Author Name<br/>
                        All rights reserved.<br/><br/>
                        ISBN: 978-0-00-000000-0<br/><br/>
                        Published by Publisher Name<br/>
                        First Edition: Month Year
                      </div>
                    </button>
                    
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('minimal'); }}
                      className={`w-full p-4 border-2 rounded-lg transition-colors text-left ${tempSelection === 'minimal' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className={`text-sm font-medium mb-2 ${tempSelection === 'minimal' ? 'text-teal-600' : 'text-slate-700'}`}>Minimal</div>
                      <div className="text-[10px] text-slate-500 font-mono bg-slate-50 p-3 rounded border">
                        © 2024 Author Name<br/>
                        All rights reserved.
                      </div>
                    </button>
                    
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('creative-commons'); }}
                      className={`w-full p-4 border-2 rounded-lg transition-colors text-left ${tempSelection === 'creative-commons' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className={`text-sm font-medium mb-2 ${tempSelection === 'creative-commons' ? 'text-teal-600' : 'text-slate-700'}`}>Creative Commons</div>
                      <div className="text-[10px] text-slate-500 font-mono bg-slate-50 p-3 rounded border">
                        This work is licensed under Creative Commons<br/>
                        Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)<br/><br/>
                        You are free to share and adapt this work for non-commercial purposes with attribution.
                      </div>
                    </button>
                    
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('public-domain'); }}
                      className={`w-full p-4 border-2 rounded-lg transition-colors text-left ${tempSelection === 'public-domain' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className={`text-sm font-medium mb-2 ${tempSelection === 'public-domain' ? 'text-teal-600' : 'text-slate-700'}`}>Public Domain</div>
                      <div className="text-[10px] text-slate-500 font-mono bg-slate-50 p-3 rounded border">
                        This work is dedicated to the public domain.<br/>
                        No rights reserved. CC0 1.0 Universal<br/><br/>
                        You may copy, modify, and distribute this work without permission.
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* TABLE OF CONTENTS EDIT MODE */}
              {frontMatterModal === 'toc' && frontMatterMode === 'edit' && (
                <div className="space-y-6">
                  <div className="flex gap-6">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Preview</h3>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 min-h-[280px] flex items-center justify-center">
                        <div className="bg-white shadow-lg rounded p-6 w-64">
                          <div className="text-sm font-serif font-bold text-slate-700 mb-4 text-center">Contents</div>
                          {chapters.length > 0 ? chapters.map((ch, idx) => (
                            <div key={ch.id} className="text-[10px] text-slate-600 flex justify-between mb-1">
                              <span>{ch.title}</span>
                              {frontMatterContent.toc.showPageNumbers && (
                                <>
                                  <span className="flex-1 border-b border-dotted border-slate-300 mx-2 mb-1" />
                                  <span>{(idx + 1) * 15}</span>
                                </>
                              )}
                            </div>
                          )) : (
                            <div className="text-[10px] text-slate-400 italic text-center">No chapters yet</div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="w-64">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Settings</h3>
                      <div className="space-y-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={frontMatterContent.toc.showPageNumbers}
                            onChange={(e) => setFrontMatterContent(prev => ({ ...prev, toc: { ...prev.toc, showPageNumbers: e.target.checked } }))}
                            className="w-4 h-4 text-teal-500 rounded focus:ring-teal-500"
                          />
                          <span className="text-sm text-slate-700">Show page numbers</span>
                        </label>
                        <p className="text-xs text-slate-500">Table of contents is auto-generated from your chapters.</p>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-4">
                    <button type="button" onClick={switchToTemplateSelection} className="text-sm text-teal-600 hover:text-teal-700 font-medium">
                      ← Change Template
                    </button>
                  </div>
                </div>
              )}

              {/* TABLE OF CONTENTS TEMPLATE SELECTION */}
              {frontMatterModal === 'toc' && frontMatterMode === 'select' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">Choose a table of contents style:</p>
                  <div className="grid grid-cols-2 gap-4">
                    {/* Classic Dotted */}
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('classic-dotted'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'classic-dotted' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-28 bg-white border border-slate-200 rounded mb-2 p-3 text-left">
                        <div className="text-[7px] font-serif font-bold text-slate-700 mb-2">Contents</div>
                        <div className="text-[6px] text-slate-600 flex justify-between">
                          <span>Chapter One</span>
                          <span className="flex-1 border-b border-dotted border-slate-300 mx-1 mb-1" />
                          <span>1</span>
                        </div>
                        <div className="text-[6px] text-slate-600 flex justify-between">
                          <span>Chapter Two</span>
                          <span className="flex-1 border-b border-dotted border-slate-300 mx-1 mb-1" />
                          <span>15</span>
                        </div>
                        <div className="text-[6px] text-slate-600 flex justify-between">
                          <span>Chapter Three</span>
                          <span className="flex-1 border-b border-dotted border-slate-300 mx-1 mb-1" />
                          <span>32</span>
                        </div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'classic-dotted' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Classic Dotted</div>
                    </button>
                    
                    {/* Modern Clean */}
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('modern-clean'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'modern-clean' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-28 bg-white border border-slate-200 rounded mb-2 p-3 text-left">
                        <div className="text-[7px] font-sans font-bold text-slate-800 mb-2 tracking-wider">CONTENTS</div>
                        <div className="text-[6px] text-slate-600 mb-1">01 — Chapter One</div>
                        <div className="text-[6px] text-slate-600 mb-1">02 — Chapter Two</div>
                        <div className="text-[6px] text-slate-600 mb-1">03 — Chapter Three</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'modern-clean' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Modern Clean</div>
                    </button>
                    
                    {/* Minimal */}
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('toc-minimal'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'toc-minimal' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-28 bg-white border border-slate-200 rounded mb-2 p-3 text-center flex flex-col justify-center">
                        <div className="text-[6px] text-slate-600 mb-1">Chapter One</div>
                        <div className="text-[6px] text-slate-600 mb-1">Chapter Two</div>
                        <div className="text-[6px] text-slate-600 mb-1">Chapter Three</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'toc-minimal' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Minimal</div>
                    </button>
                    
                    {/* Numbered */}
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('numbered'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'numbered' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-28 bg-white border border-slate-200 rounded mb-2 p-3 text-left">
                        <div className="text-[7px] font-serif text-slate-700 mb-2">Table of Contents</div>
                        <div className="text-[6px] text-slate-600 flex gap-2 mb-1"><span className="font-bold">1.</span> The Beginning</div>
                        <div className="text-[6px] text-slate-600 flex gap-2 mb-1"><span className="font-bold">2.</span> The Middle</div>
                        <div className="text-[6px] text-slate-600 flex gap-2 mb-1"><span className="font-bold">3.</span> The End</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'numbered' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Numbered</div>
                    </button>
                    
                    {/* Indented */}
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('indented'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'indented' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-28 bg-white border border-slate-200 rounded mb-2 p-3 text-left">
                        <div className="text-[7px] font-serif text-slate-700 mb-2">Contents</div>
                        <div className="text-[6px] text-slate-700 font-medium">Part One</div>
                        <div className="text-[5px] text-slate-500 pl-2">Chapter 1</div>
                        <div className="text-[5px] text-slate-500 pl-2">Chapter 2</div>
                        <div className="text-[6px] text-slate-700 font-medium mt-1">Part Two</div>
                        <div className="text-[5px] text-slate-500 pl-2">Chapter 3</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'indented' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Indented</div>
                    </button>
                  </div>
                </div>
              )}

              {/* DEDICATION EDIT MODE */}
              {frontMatterModal === 'dedication' && frontMatterMode === 'edit' && (
                <div className="space-y-6">
                  <div className="flex gap-6">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Preview</h3>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 min-h-[280px] flex items-center justify-center">
                        <div className="bg-white shadow-lg rounded p-8 w-64 h-72 flex flex-col items-center justify-center">
                          {tempSelection === 'centered' && (
                            <div className="text-center italic text-slate-600 text-sm leading-relaxed">
                              {frontMatterContent.dedication.text || 'Your dedication text...'}
                            </div>
                          )}
                          {tempSelection === 'left-header' && (
                            <div className="text-left w-full">
                              <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Dedication</div>
                              <div className="text-sm text-slate-600 leading-relaxed">
                                {frontMatterContent.dedication.text || 'Your dedication text...'}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="w-72">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Your Dedication</h3>
                      <textarea
                        value={frontMatterContent.dedication.text}
                        onChange={(e) => setFrontMatterContent(prev => ({ ...prev, dedication: { ...prev.dedication, text: e.target.value } }))}
                        placeholder="To my family, who believed in me from the beginning..."
                        className="w-full h-40 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none font-serif italic"
                      />
                      <p className="text-xs text-slate-400 mt-2">Write a heartfelt message to someone special.</p>
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-4">
                    <button type="button" onClick={switchToTemplateSelection} className="text-sm text-teal-600 hover:text-teal-700 font-medium">
                      ← Change Template
                    </button>
                  </div>
                </div>
              )}

              {/* DEDICATION TEMPLATE SELECTION */}
              {frontMatterModal === 'dedication' && frontMatterMode === 'select' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">Choose a dedication style:</p>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('centered'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'centered' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-24 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-center">
                        <div className="text-[7px] italic text-slate-600 text-center">For my family,<br/>who believed in me</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'centered' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Centered Italic</div>
                    </button>
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('left-header'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'left-header' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-24 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-start justify-center">
                        <div className="text-[6px] text-slate-500 uppercase tracking-wider mb-1">Dedication</div>
                        <div className="text-[7px] text-slate-600">To those who dream</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'left-header' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Left with Header</div>
                    </button>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Your dedication text:</label>
                    <textarea
                      value={frontMatterContent.dedication.text}
                      onChange={(e) => setFrontMatterContent(prev => ({ ...prev, dedication: { ...prev.dedication, text: e.target.value } }))}
                      placeholder="To my family, who believed in me from the beginning..."
                      className="w-full h-32 px-4 py-3 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:outline-none resize-none font-serif italic"
                    />
                  </div>
                </div>
              )}

              {/* PROLOGUE EDIT MODE */}
              {frontMatterModal === 'prologue' && frontMatterMode === 'edit' && (
                <div className="space-y-6">
                  <div className="flex gap-6">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Preview</h3>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 min-h-[280px] flex items-center justify-center">
                        <div className="bg-white shadow-lg rounded p-6 w-64">
                          {tempSelection === 'classic' && (
                            <div className="text-center mb-4">
                              <div className="text-sm font-serif text-slate-700 mb-1">{frontMatterContent.prologue.title.toUpperCase()}</div>
                              <div className="w-12 h-0.5 bg-slate-300 mx-auto" />
                            </div>
                          )}
                          {tempSelection === 'modern-bold' && (
                            <div className="text-center mb-4">
                              <div className="text-sm font-sans font-bold text-slate-800 tracking-widest">{frontMatterContent.prologue.title.toUpperCase()}</div>
                            </div>
                          )}
                          {tempSelection === 'elegant' && (
                            <div className="text-center mb-4">
                              <div className="text-sm font-serif italic text-slate-600">{frontMatterContent.prologue.title}</div>
                              <div className="text-[10px] text-slate-400 mt-1">✦</div>
                            </div>
                          )}
                          <div className="text-[9px] text-slate-500 leading-relaxed">
                            {frontMatterContent.prologue.content || 'Your prologue content will appear here...'}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="w-72">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Edit Content</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Title</label>
                          <input
                            type="text"
                            value={frontMatterContent.prologue.title}
                            onChange={(e) => setFrontMatterContent(prev => ({ ...prev, prologue: { ...prev.prologue, title: e.target.value } }))}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:border-teal-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Content (optional preview)</label>
                          <textarea
                            value={frontMatterContent.prologue.content}
                            onChange={(e) => setFrontMatterContent(prev => ({ ...prev, prologue: { ...prev.prologue, content: e.target.value } }))}
                            placeholder="Write the beginning of your prologue..."
                            className="w-full h-32 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-4">
                    <button type="button" onClick={switchToTemplateSelection} className="text-sm text-teal-600 hover:text-teal-700 font-medium">
                      ← Change Template
                    </button>
                  </div>
                </div>
              )}

              {/* PROLOGUE TEMPLATE SELECTION */}
              {frontMatterModal === 'prologue' && frontMatterMode === 'select' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">Choose a prologue header style:</p>
                  <div className="grid grid-cols-3 gap-4">
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('classic'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'classic' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-24 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-start">
                        <div className="text-[8px] font-serif text-slate-700 mb-1">PROLOGUE</div>
                        <div className="w-8 h-0.5 bg-slate-300" />
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'classic' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Classic</div>
                    </button>
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('modern-bold'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'modern-bold' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-24 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-start">
                        <div className="text-[9px] font-sans font-bold text-slate-800 tracking-widest">PROLOGUE</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'modern-bold' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Modern Bold</div>
                    </button>
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('elegant'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'elegant' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-24 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-start">
                        <div className="text-[8px] font-serif italic text-slate-600">Prologue</div>
                        <div className="text-[5px] text-slate-400 mt-1">✦</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'elegant' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Elegant</div>
                    </button>
                  </div>
                </div>
              )}

              {/* EPILOGUE EDIT MODE */}
              {frontMatterModal === 'epilogue' && frontMatterMode === 'edit' && (
                <div className="space-y-6">
                  <div className="flex gap-6">
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Preview</h3>
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 min-h-[280px] flex items-center justify-center">
                        <div className="bg-white shadow-lg rounded p-6 w-64">
                          {tempSelection === 'classic' && (
                            <div className="text-center mb-4">
                              <div className="text-sm font-serif text-slate-700 mb-1">{frontMatterContent.epilogue.title.toUpperCase()}</div>
                              <div className="w-12 h-0.5 bg-slate-300 mx-auto" />
                            </div>
                          )}
                          {tempSelection === 'modern-bold' && (
                            <div className="text-center mb-4">
                              <div className="text-sm font-sans font-bold text-slate-800 tracking-widest">{frontMatterContent.epilogue.title.toUpperCase()}</div>
                            </div>
                          )}
                          {tempSelection === 'elegant' && (
                            <div className="text-center mb-4">
                              <div className="text-sm font-serif italic text-slate-600">{frontMatterContent.epilogue.title}</div>
                              <div className="text-[10px] text-slate-400 mt-1">✦</div>
                            </div>
                          )}
                          <div className="text-[9px] text-slate-500 leading-relaxed">
                            {frontMatterContent.epilogue.content || 'Your epilogue content will appear here...'}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="w-72">
                      <h3 className="text-sm font-medium text-slate-700 mb-3">Edit Content</h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Title</label>
                          <input
                            type="text"
                            value={frontMatterContent.epilogue.title}
                            onChange={(e) => setFrontMatterContent(prev => ({ ...prev, epilogue: { ...prev.epilogue, title: e.target.value } }))}
                            className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:border-teal-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-500 mb-1">Content (optional preview)</label>
                          <textarea
                            value={frontMatterContent.epilogue.content}
                            onChange={(e) => setFrontMatterContent(prev => ({ ...prev, epilogue: { ...prev.epilogue, content: e.target.value } }))}
                            placeholder="Write the beginning of your epilogue..."
                            className="w-full h-32 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-slate-200 pt-4">
                    <button type="button" onClick={switchToTemplateSelection} className="text-sm text-teal-600 hover:text-teal-700 font-medium">
                      ← Change Template
                    </button>
                  </div>
                </div>
              )}

              {/* EPILOGUE TEMPLATE SELECTION */}
              {frontMatterModal === 'epilogue' && frontMatterMode === 'select' && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">Choose an epilogue header style:</p>
                  <div className="grid grid-cols-3 gap-4">
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('classic'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'classic' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-24 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-start">
                        <div className="text-[8px] font-serif text-slate-700 mb-1">EPILOGUE</div>
                        <div className="w-8 h-0.5 bg-slate-300" />
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'classic' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Classic</div>
                    </button>
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('modern-bold'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'modern-bold' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-24 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-start">
                        <div className="text-[9px] font-sans font-bold text-slate-800 tracking-widest">EPILOGUE</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'modern-bold' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Modern Bold</div>
                    </button>
                    <button 
                      type="button" onClick={(e) => { e.stopPropagation(); handleTemplateSelect('elegant'); }}
                      className={`p-3 border-2 rounded-lg transition-colors group ${tempSelection === 'elegant' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-400'}`}
                    >
                      <div className="h-24 bg-white border border-slate-200 rounded mb-2 p-3 flex flex-col items-center justify-start">
                        <div className="text-[8px] font-serif italic text-slate-600">Epilogue</div>
                        <div className="text-[5px] text-slate-400 mt-1">✦</div>
                      </div>
                      <div className={`text-sm font-medium ${tempSelection === 'elegant' ? 'text-teal-600' : 'text-slate-700 group-hover:text-teal-600'}`}>Elegant</div>
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200">
              {frontMatterMode === 'select' ? (
                <>
                  <div className="text-sm text-slate-500">
                    {tempSelection && <span>Selected: <strong className="text-teal-600">{tempSelection}</strong></span>}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={closeFrontMatterModal}
                      className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={applyTemplate}
                      disabled={!tempSelection}
                      className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Use This Template
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm text-slate-500">
                    Template: <strong className="text-teal-600">{tempSelection}</strong>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={closeFrontMatterModal}
                      className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
                    >
                      Done
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Chapter Settings Modal */}
      {showChapterSettings && currentChapter && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Settings size={20} className="text-teal-500" />
                <h2 className="text-lg font-semibold text-slate-800">Chapter Settings</h2>
              </div>
              <button
                onClick={() => setShowChapterSettings(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              {/* Chapter Title Display */}
              <div className="bg-slate-50 rounded-lg p-3">
                <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Chapter</div>
                <div className="font-medium text-slate-800">{currentChapter.title}</div>
              </div>

              {/* Display Options */}
              <div>
                <div className="text-sm font-medium text-slate-700 mb-3">Display Options</div>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={chapterSettings.hideTitle}
                      onChange={(e) => setChapterSettings({ ...chapterSettings, hideTitle: e.target.checked })}
                      className="w-4 h-4 text-teal-500 rounded focus:ring-teal-500"
                    />
                    <div>
                      <div className="text-sm text-slate-700">Hide chapter title</div>
                      <div className="text-xs text-slate-500">Don&apos;t display the title in the exported book</div>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={chapterSettings.hideFromToc}
                      onChange={(e) => setChapterSettings({ ...chapterSettings, hideFromToc: e.target.checked })}
                      className="w-4 h-4 text-teal-500 rounded focus:ring-teal-500"
                    />
                    <div>
                      <div className="text-sm text-slate-700">Hide from Table of Contents</div>
                      <div className="text-xs text-slate-500">Exclude this chapter from the TOC</div>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={chapterSettings.startOnNewPage}
                      onChange={(e) => setChapterSettings({ ...chapterSettings, startOnNewPage: e.target.checked })}
                      className="w-4 h-4 text-teal-500 rounded focus:ring-teal-500"
                    />
                    <div>
                      <div className="text-sm text-slate-700">Start on new page</div>
                      <div className="text-xs text-slate-500">Begin this chapter on a fresh page</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Chapter Notes */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Chapter Notes / Synopsis
                </label>
                <textarea
                  value={chapterSettings.notes}
                  onChange={(e) => setChapterSettings({ ...chapterSettings, notes: e.target.value })}
                  placeholder="Add notes about this chapter (plot points, reminders, etc.)..."
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 resize-none text-sm"
                />
                <div className="text-xs text-slate-400 mt-1">Notes are for your reference only and won&apos;t be exported</div>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200">
              <button
                onClick={() => setShowChapterSettings(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveChapterSettings}
                className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden file input for chapter import */}
      <input
        ref={chapterFileInputRef}
        type="file"
        accept=".txt,.json,.html,.htm,.md,.docx"
        onChange={handleImportChapter}
        className="hidden"
      />

      {/* Chapter Menu */}
      {showChapterMenu && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowChapterMenu(false); setShowExportSubmenu(false); }}>
          <div 
            className="absolute left-56 bottom-16 w-52 bg-white rounded-lg shadow-lg border border-slate-200 py-1"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Import Chapter */}
            <button 
              onClick={() => chapterFileInputRef.current?.click()}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-2"
            >
              <Upload size={14} />
              Import Chapter
            </button>
            
            {/* Export Chapter - with submenu */}
            <div className="relative">
              <button 
                onClick={() => setShowExportSubmenu(!showExportSubmenu)}
                disabled={!currentChapter}
                className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download size={14} />
                Export Chapter
                <ChevronRight size={14} className="ml-auto" />
              </button>
              
              {/* Export submenu */}
              {showExportSubmenu && currentChapter && (
                <div className="absolute left-full top-0 ml-1 w-44 bg-white rounded-lg shadow-lg border border-slate-200 py-1">
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Documents</div>
                  <button 
                    onClick={handleExportChapterDocx}
                    className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left"
                  >
                    Word (.docx)
                  </button>
                  <button 
                    onClick={handleExportChapterPdf}
                    className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left"
                  >
                    PDF (Print)
                  </button>
                  <button 
                    onClick={handleExportChapterEpub}
                    className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left"
                  >
                    EPUB (.epub)
                  </button>
                  <div className="border-t border-slate-200 my-1" />
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Other</div>
                  <button 
                    onClick={handleExportChapterText}
                    className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left"
                  >
                    Text (.txt)
                  </button>
                  <button 
                    onClick={handleExportChapterHtml}
                    className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left"
                  >
                    HTML (.html)
                  </button>
                  <button 
                    onClick={handleExportChapterJson}
                    className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left"
                  >
                    JSON (.json)
                  </button>
                </div>
              )}
            </div>
            
            <div className="border-t border-slate-200 my-1" />
            
            <button 
              onClick={openChapterSettings}
              disabled={!currentChapter}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Settings size={14} />
              Chapter Settings
            </button>
            <button 
              onClick={handleDuplicateChapter}
              disabled={!currentChapter}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Copy size={14} />
              Duplicate Chapter
            </button>
            <button 
              onClick={() => {
                if (currentChapter) {
                  setDeleteChapterConfirm(true);
                  setShowChapterMenu(false);
                }
              }}
              disabled={!currentChapter}
              className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 size={14} />
              Delete Chapter
            </button>
          </div>
        </div>
      )}

      {/* Zen Mode - Full Screen Writing Experience */}
      <ZenMode
        isOpen={zenMode}
        onClose={() => {
          // Save zen mode content back to chapter when closing
          if (currentChapter && zenModeContent) {
            const paragraphs = zenModeContent.split(/\n\n+/);
            const blocks = paragraphs.map(para => {
              const trimmed = para.trim();
              if (trimmed === '* * *' || trimmed === '***') {
                return { type: 'sceneBreak' as const };
              }
              return {
                type: 'paragraph' as const,
                spans: [{ text: trimmed }],
              };
            }).filter(block => block.type === 'sceneBreak' || (block.type === 'paragraph' && block.spans[0].text));
            
            updateChapter({
              ...currentChapter,
              doc: { type: 'doc', blocks: blocks.length > 0 ? blocks : [{ type: 'paragraph', spans: [{ text: '' }] }] },
            });
          }
          setZenMode(false);
        }}
        content={zenModeContent}
        onContentChange={setZenModeContent}
        chapterTitle={currentChapter?.title || 'Untitled'}
        wordCount={zenModeContent.trim() ? zenModeContent.trim().split(/\s+/).length : 0}
        dailyGoal={currentBook?.goals.dailyWordTarget || 0}
      />

      {/* Template Picker */}
      <TemplatePicker
        isOpen={showTemplatePicker}
        onClose={() => setShowTemplatePicker(false)}
        bookId={currentBook?.id || ''}
        onInsert={(content) => {
          if (currentChapter) {
            // Convert template text to blocks and append to chapter
            const paragraphs = content.split(/\n\n+/);
            const newBlocks = paragraphs.map(para => {
              const trimmed = para.trim();
              if (trimmed === '* * *' || trimmed === '***') {
                return { type: 'sceneBreak' as const };
              }
              return {
                type: 'paragraph' as const,
                spans: [{ text: trimmed }],
              };
            }).filter(block => block.type === 'sceneBreak' || (block.type === 'paragraph' && block.spans[0].text));
            
            updateChapter({
              ...currentChapter,
              doc: {
                type: 'doc',
                blocks: [...currentChapter.doc.blocks, ...newBlocks],
              },
            });
          }
        }}
      />

      {/* Keyboard Shortcuts Modal */}
      {showKeyboardShortcuts && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-50" 
            onClick={() => setShowKeyboardShortcuts(false)} 
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden pointer-events-auto">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
                    <Keyboard className="text-teal-600" size={20} />
                  </div>
                  <h2 className="text-lg font-semibold text-slate-800">Keyboard Shortcuts</h2>
                </div>
                <button
                  onClick={() => setShowKeyboardShortcuts(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {/* Editor Shortcuts */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Editor</h3>
                  <div className="space-y-2">
                    {[
                      { keys: 'Ctrl + B', action: 'Bold text' },
                      { keys: 'Ctrl + I', action: 'Italic text' },
                      { keys: 'Ctrl + U', action: 'Underline text' },
                      { keys: 'Ctrl + Shift + 8', action: 'Insert scene break' },
                      { keys: 'Ctrl + Z', action: 'Undo' },
                      { keys: 'Ctrl + Y', action: 'Redo' },
                      { keys: 'Ctrl + A', action: 'Select all' },
                    ].map(({ keys, action }) => (
                      <div key={keys} className="flex items-center justify-between py-2">
                        <span className="text-slate-600">{action}</span>
                        <kbd className="px-2 py-1 bg-slate-100 rounded text-xs font-mono text-slate-700">{keys}</kbd>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Navigation Shortcuts */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Navigation</h3>
                  <div className="space-y-2">
                    {[
                      { keys: 'Ctrl + S', action: 'Save (auto-saves)' },
                      { keys: 'Ctrl + N', action: 'New chapter' },
                      { keys: 'Ctrl + Shift + F', action: 'Toggle focus mode' },
                      { keys: 'Ctrl + /', action: 'Show shortcuts' },
                      { keys: 'Escape', action: 'Close modal/menu' },
                    ].map(({ keys, action }) => (
                      <div key={keys} className="flex items-center justify-between py-2">
                        <span className="text-slate-600">{action}</span>
                        <kbd className="px-2 py-1 bg-slate-100 rounded text-xs font-mono text-slate-700">{keys}</kbd>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Text Formatting */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Text Alignment</h3>
                  <div className="space-y-2">
                    {[
                      { keys: 'Ctrl + Shift + L', action: 'Align left' },
                      { keys: 'Ctrl + Shift + E', action: 'Align center' },
                      { keys: 'Ctrl + Shift + R', action: 'Align right' },
                      { keys: 'Ctrl + Shift + J', action: 'Justify' },
                    ].map(({ keys, action }) => (
                      <div key={keys} className="flex items-center justify-between py-2">
                        <span className="text-slate-600">{action}</span>
                        <kbd className="px-2 py-1 bg-slate-100 rounded text-xs font-mono text-slate-700">{keys}</kbd>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
                <p className="text-xs text-slate-500 text-center">
                  Press <kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">Esc</kbd> or <kbd className="px-1.5 py-0.5 bg-white rounded border text-xs">Ctrl + /</kbd> to close
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Delete Chapter Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteChapterConfirm}
        title="Delete Chapter"
        message="Are you sure you want to delete this chapter? This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={() => {
          if (currentChapter) {
            deleteChapter(currentChapter.id);
          }
          setDeleteChapterConfirm(false);
        }}
        onCancel={() => setDeleteChapterConfirm(false)}
      />
    </div>
  );
}

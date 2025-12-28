'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useBookStore } from '@/store';
import { useSettings } from '@/context/SettingsContext';
import {
  Loader2,
  Settings,
  User,
  Edit3,
  X,
  Book,
  ListTodo,
  Tag,
  NotebookPen,
  Plus,
  Search,
  Trash2,
  Download,
  Upload,
  HardDrive,
  CheckSquare,
} from 'lucide-react';
import { downloadBackup, restoreBackup, getLastBackupInfo } from '@/services/backup';
import { saveSession } from '@/services/session';

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const pathname = usePathname();
  const bookId = params.bookId as string;

  const { currentBook, isLoading, loadBook, updateBook } = useBookStore();
  const [activeMode, setActiveMode] = useState<'writing' | 'formatting' | 'stats' | 'elements'>('writing');
  
  // Edit book details modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [editedAuthor, setEditedAuthor] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [editedGenre, setEditedGenre] = useState('');
  
  // Settings modal state
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const { settings: appSettings, updateSettings } = useSettings();
  
  // Backup state
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);
  
  // Handle backup download
  const handleBackupDownload = async () => {
    setIsBackingUp(true);
    setBackupMessage(null);
    try {
      await downloadBackup();
      setBackupMessage({ type: 'success', text: 'Backup downloaded successfully!' });
    } catch (err) {
      setBackupMessage({ type: 'error', text: 'Failed to create backup' });
    } finally {
      setIsBackingUp(false);
    }
  };
  
  // Handle restore from file
  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsRestoring(true);
    setBackupMessage(null);
    try {
      const result = await restoreBackup(file);
      if (result.success) {
        setBackupMessage({ type: 'success', text: result.message });
        // Reload the page to reflect restored data
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setBackupMessage({ type: 'error', text: result.message });
      }
    } catch (err) {
      setBackupMessage({ type: 'error', text: 'Failed to restore backup' });
    } finally {
      setIsRestoring(false);
      if (restoreInputRef.current) restoreInputRef.current.value = '';
    }
  };
  
  // User profile dropdown state
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [userName, setUserName] = useState('Writer');
  const [userEmail, setUserEmail] = useState('');
  
  // Tasks state
  type TaskStatus = 'pending' | 'in_progress' | 'completed';
  interface Task {
    id: string;
    text: string;
    status: TaskStatus;
    createdAt: string;
  }
  
  const [showTasks, setShowTasks] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('slate-tasks');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [newTaskText, setNewTaskText] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskText, setEditingTaskText] = useState('');
  
  // Persist tasks to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('slate-tasks', JSON.stringify(tasks));
    }
  }, [tasks]);
  
  const pendingCount = tasks.filter(t => t.status !== 'completed').length;
  
  const addTask = () => {
    if (newTaskText.trim()) {
      setTasks(prev => [...prev, {
        id: crypto.randomUUID(),
        text: newTaskText.trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      }]);
      setNewTaskText('');
    }
  };
  
  const updateTaskStatus = (id: string, status: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };
  
  const updateTaskText = (id: string) => {
    if (editingTaskText.trim()) {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, text: editingTaskText.trim() } : t));
    }
    setEditingTaskId(null);
    setEditingTaskText('');
  };
  
  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };
  
  const clearCompletedTasks = () => {
    setTasks(prev => prev.filter(t => t.status !== 'completed'));
  };
  
  // Notes state
  type NoteCategory = 'general' | 'story' | 'characters' | 'plot' | 'worldbuilding' | 'research';
  interface Note {
    id: string;
    title: string;
    content: string;
    category: NoteCategory;
    createdAt: string;
    updatedAt: string;
  }
  
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState<Note[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`slate-notes-${bookId}`);
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [noteFilter, setNoteFilter] = useState<NoteCategory | 'all'>('all');
  const [noteSearch, setNoteSearch] = useState('');
  
  // Persist notes to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && bookId) {
      localStorage.setItem(`slate-notes-${bookId}`, JSON.stringify(notes));
    }
  }, [notes, bookId]);
  
  const NOTE_CATEGORIES: { value: NoteCategory; label: string; color: string }[] = [
    { value: 'general', label: 'General', color: 'bg-slate-100 text-slate-700' },
    { value: 'story', label: 'Story', color: 'bg-blue-100 text-blue-700' },
    { value: 'characters', label: 'Characters', color: 'bg-purple-100 text-purple-700' },
    { value: 'plot', label: 'Plot', color: 'bg-green-100 text-green-700' },
    { value: 'worldbuilding', label: 'World', color: 'bg-amber-100 text-amber-700' },
    { value: 'research', label: 'Research', color: 'bg-pink-100 text-pink-700' },
  ];
  
  const addNote = () => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: 'Untitled Note',
      content: '',
      category: 'general',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes(prev => [newNote, ...prev]);
    setSelectedNote(newNote);
  };
  
  const updateNote = (id: string, updates: Partial<Note>) => {
    setNotes(prev => prev.map(n => 
      n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
    ));
    if (selectedNote?.id === id) {
      setSelectedNote(prev => prev ? { ...prev, ...updates } : null);
    }
  };
  
  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (selectedNote?.id === id) {
      setSelectedNote(null);
    }
  };
  
  const filteredNotes = notes.filter(n => {
    const matchesCategory = noteFilter === 'all' || n.category === noteFilter;
    const matchesSearch = noteSearch === '' || 
      n.title.toLowerCase().includes(noteSearch.toLowerCase()) ||
      n.content.toLowerCase().includes(noteSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  
  // Open modal with current book data
  const openEditModal = () => {
    if (currentBook) {
      setEditedTitle(currentBook.title);
      setEditedAuthor(currentBook.author || '');
      setEditedDescription(currentBook.description || '');
      setEditedGenre(currentBook.genre || '');
      setShowEditModal(true);
    }
  };
  
  // Save book details
  const saveBookDetails = async () => {
    if (currentBook && editedTitle.trim()) {
      await updateBook({
        ...currentBook,
        title: editedTitle.trim(),
        author: editedAuthor.trim(),
        description: editedDescription.trim(),
        genre: editedGenre.trim(),
      });
      setShowEditModal(false);
    }
  };

  useEffect(() => {
    if (bookId) {
      loadBook(bookId);
    }
  }, [bookId, loadBook]);

  // Determine active mode from pathname
  useEffect(() => {
    if (pathname.includes('/stats')) {
      setActiveMode('stats');
    } else if (pathname.includes('/elements')) {
      setActiveMode('elements');
    } else if (pathname.includes('/theme') || pathname.includes('/preview') || pathname.includes('/export')) {
      setActiveMode('formatting');
    } else {
      setActiveMode('writing');
    }
  }, [pathname]);

  // Save session for "welcome back" feature
  useEffect(() => {
    if (currentBook && pathname) {
      const tab = pathname.split('/').pop() || 'write';
      saveSession(pathname, currentBook.id, currentBook.title, tab);
    }
  }, [pathname, currentBook]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <Loader2 className="animate-spin text-teal-500" size={32} />
      </div>
    );
  }

  if (!currentBook) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="text-center">
          <p className="text-slate-500 mb-4">Manuscript not found</p>
          <Link
            href="/books"
            className="text-teal-500 hover:text-teal-600 underline"
          >
            Return to library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-100 flex flex-col overflow-hidden">
      {/* Dark Header Bar */}
      <header className="bg-slate-800 text-white flex-shrink-0">
        <div className="flex items-center justify-between px-3 py-2">
          {/* Left: Logo + App Name + Book Title + Edit Details */}
          <div className="flex items-center gap-3">
            <Link
              href="/books"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              title="Back to library"
            >
              <Image 
                src="/icon.svg" 
                alt="Slate logo" 
                width={28}
                height={28}
                className="rounded-md"
              />
              <span className="text-sm font-semibold text-white">Slate</span>
            </Link>
            <div className="h-5 w-px bg-slate-600" />
            <span className="text-sm font-medium text-white">
              {currentBook.title}
            </span>
            <button 
              onClick={openEditModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-xs font-medium transition-colors"
            >
              <Edit3 size={12} />
              Edit book details
            </button>
          </div>

          {/* Center: Writing / Formatting Tabs */}
          <nav className="flex items-center">
            <Link
              href={`/studio/${bookId}/write`}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeMode === 'writing'
                  ? 'text-white border-b-2 border-teal-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Writing
            </Link>
            <Link
              href={`/studio/${bookId}/theme`}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeMode === 'formatting'
                  ? 'text-white border-b-2 border-teal-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Formatting
            </Link>
            <Link
              href={`/studio/${bookId}/stats`}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeMode === 'stats'
                  ? 'text-white border-b-2 border-teal-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Stats
            </Link>
            <Link
              href={`/studio/${bookId}/elements`}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeMode === 'elements'
                  ? 'text-white border-b-2 border-teal-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Elements
            </Link>
            <Link
              href={`/studio/${bookId}/plotting`}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                pathname.includes('/plotting')
                  ? 'text-white border-b-2 border-teal-400'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Plotting
            </Link>
          </nav>

          {/* Right: Icons */}
          <div className="flex items-center gap-1">
            {/* Tasks */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowTasks(!showTasks);
                  setShowUserMenu(false);
                }}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors relative"
                title="Tasks"
              >
                <ListTodo size={18} />
                {pendingCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-amber-500 rounded-full text-[10px] text-white flex items-center justify-center font-medium">
                    {pendingCount}
                  </span>
                )}
              </button>
              
              {/* Tasks Dropdown */}
              {showTasks && (
                <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <h3 className="font-semibold text-slate-800">Tasks</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      {tasks.filter(t => t.status === 'completed').length}/{tasks.length} done
                    </div>
                  </div>
                  
                  {/* Add new task */}
                  <div className="px-4 py-3 border-b border-slate-100">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addTask()}
                        placeholder="Add a new task..."
                        className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none"
                      />
                      <button
                        onClick={addTask}
                        disabled={!newTaskText.trim()}
                        className="px-3 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 disabled:opacity-50 text-sm"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  
                  <div className="max-h-80 overflow-auto">
                    {tasks.length === 0 ? (
                      <div className="py-8 text-center text-slate-400">
                        <CheckSquare className="mx-auto mb-2" size={24} />
                        <p className="text-sm">No tasks yet</p>
                        <p className="text-xs mt-1">Add a task to get started</p>
                      </div>
                    ) : (
                      <>
                        {/* Pending & In Progress Tasks */}
                        {tasks.filter(t => t.status !== 'completed').map(task => (
                          <div
                            key={task.id}
                            className="px-4 py-3 border-b border-slate-100 hover:bg-slate-50 group"
                          >
                            <div className="flex items-start gap-3">
                              <button
                                onClick={() => updateTaskStatus(task.id, task.status === 'pending' ? 'in_progress' : 'completed')}
                                className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                                  task.status === 'in_progress' 
                                    ? 'border-amber-500 bg-amber-100' 
                                    : 'border-slate-300 hover:border-teal-500'
                                }`}
                                title={task.status === 'pending' ? 'Mark as in progress' : 'Mark as complete'}
                              >
                                {task.status === 'in_progress' && (
                                  <div className="w-2 h-2 bg-amber-500 rounded-full" />
                                )}
                              </button>
                              <div className="flex-1 min-w-0">
                                {editingTaskId === task.id ? (
                                  <input
                                    type="text"
                                    value={editingTaskText}
                                    onChange={(e) => setEditingTaskText(e.target.value)}
                                    onBlur={() => updateTaskText(task.id)}
                                    onKeyDown={(e) => e.key === 'Enter' && updateTaskText(task.id)}
                                    className="w-full px-2 py-1 text-sm border border-teal-500 rounded focus:outline-none"
                                    autoFocus
                                  />
                                ) : (
                                  <p 
                                    className="text-sm text-slate-700 cursor-pointer"
                                    onClick={() => {
                                      setEditingTaskId(task.id);
                                      setEditingTaskText(task.text);
                                    }}
                                  >
                                    {task.text}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-1">
                                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                                    task.status === 'in_progress' 
                                      ? 'bg-amber-100 text-amber-700' 
                                      : 'bg-slate-100 text-slate-500'
                                  }`}>
                                    {task.status === 'in_progress' ? 'In Progress' : 'Pending'}
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => deleteTask(task.id)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                        
                        {/* Completed Tasks */}
                        {tasks.filter(t => t.status === 'completed').length > 0 && (
                          <>
                            <div className="px-4 py-2 bg-slate-50 text-xs font-medium text-slate-500">
                              Completed ({tasks.filter(t => t.status === 'completed').length})
                            </div>
                            {tasks.filter(t => t.status === 'completed').map(task => (
                              <div
                                key={task.id}
                                className="px-4 py-3 border-b border-slate-100 hover:bg-slate-50 group"
                              >
                                <div className="flex items-start gap-3">
                                  <button
                                    onClick={() => updateTaskStatus(task.id, 'pending')}
                                    className="mt-0.5 w-5 h-5 rounded border-2 border-green-500 bg-green-500 flex items-center justify-center"
                                    title="Mark as pending"
                                  >
                                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                  </button>
                                  <p className="flex-1 text-sm text-slate-400 line-through">{task.text}</p>
                                  <button
                                    onClick={() => deleteTask(task.id)}
                                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </>
                        )}
                      </>
                    )}
                  </div>
                  
                  {tasks.filter(t => t.status === 'completed').length > 0 && (
                    <div className="px-4 py-2 border-t border-slate-200 bg-slate-50">
                      <button 
                        onClick={clearCompletedTasks}
                        className="text-xs text-slate-500 hover:text-slate-700"
                      >
                        Clear completed
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Notes */}
            <button 
              onClick={() => setShowNotes(true)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors relative"
              title="Notes"
            >
              <NotebookPen size={18} />
              {notes.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-purple-500 rounded-full text-[10px] text-white flex items-center justify-center font-medium">
                  {notes.length}
                </span>
              )}
            </button>
            
            <button 
              onClick={() => setShowSettingsModal(true)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
              title="Settings"
            >
              <Settings size={18} />
            </button>
            
            {/* User Profile */}
            <div className="relative ml-2">
              <button 
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowTasks(false);
                }}
                className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white text-sm font-medium hover:bg-teal-600 transition-colors"
                title="User Menu"
              >
                {userName.charAt(0).toUpperCase()}
              </button>
              
              {/* User Dropdown */}
              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                    <p className="font-medium text-slate-800">{userName}</p>
                    <p className="text-sm text-slate-500">{userEmail || 'No email set'}</p>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setShowProfileModal(true);
                        setShowUserMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                    >
                      <User size={16} />
                      Edit Profile
                    </button>
                    <button
                      onClick={() => {
                        setShowSettingsModal(true);
                        setShowUserMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                    >
                      <Settings size={16} />
                      Settings
                    </button>
                  </div>
                  <div className="border-t border-slate-200 py-1">
                    <button
                      onClick={() => setShowUserMenu(false)}
                      className="w-full px-4 py-2 text-left text-sm text-slate-500 hover:bg-slate-100"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">{children}</main>

      {/* Edit Book Details Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Book size={20} className="text-teal-500" />
                <h2 className="text-lg font-semibold text-slate-800">Edit Book Details</h2>
              </div>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  <Book size={14} className="inline mr-1" />
                  Book Title
                </label>
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  placeholder="Enter book title..."
                />
              </div>
              
              {/* Author */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  <User size={14} className="inline mr-1" />
                  Author Name
                </label>
                <input
                  type="text"
                  value={editedAuthor}
                  onChange={(e) => setEditedAuthor(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  placeholder="Enter author name..."
                />
              </div>
              
              {/* Genre */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  <Tag size={14} className="inline mr-1" />
                  Genre
                </label>
                <select
                  value={editedGenre}
                  onChange={(e) => setEditedGenre(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="">Select a genre...</option>
                  <option value="fiction">Fiction</option>
                  <option value="non-fiction">Non-Fiction</option>
                  <option value="mystery">Mystery</option>
                  <option value="thriller">Thriller</option>
                  <option value="romance">Romance</option>
                  <option value="fantasy">Fantasy</option>
                  <option value="sci-fi">Science Fiction</option>
                  <option value="horror">Horror</option>
                  <option value="literary">Literary Fiction</option>
                  <option value="memoir">Memoir</option>
                  <option value="biography">Biography</option>
                  <option value="self-help">Self-Help</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description / Synopsis
                </label>
                <textarea
                  value={editedDescription}
                  onChange={(e) => setEditedDescription(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 resize-none"
                  placeholder="Write a brief description of your book..."
                />
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveBookDetails}
                disabled={!editedTitle.trim()}
                className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Settings size={20} className="text-teal-500" />
                <h2 className="text-lg font-semibold text-slate-800">Settings</h2>
              </div>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Editor Settings */}
              <section>
                <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-4">Editor</h3>
                <div className="space-y-4">
                  {/* Editor Font */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Editor Font</label>
                      <p className="text-xs text-slate-500">Font used in the writing editor</p>
                    </div>
                    <select
                      value={appSettings.editorFont}
                      onChange={(e) => updateSettings({ editorFont: e.target.value })}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none text-sm"
                    >
                      <option value="Georgia">Georgia</option>
                      <option value="Palatino">Palatino</option>
                      <option value="Times New Roman">Times New Roman</option>
                      <option value="Garamond">Garamond</option>
                      <option value="Baskerville">Baskerville</option>
                      <option value="Merriweather">Merriweather</option>
                      <option value="Lora">Lora</option>
                      <option value="Source Serif Pro">Source Serif Pro</option>
                      <option value="Inter">Inter</option>
                      <option value="Open Sans">Open Sans</option>
                      <option value="Roboto">Roboto</option>
                    </select>
                  </div>
                  
                  {/* Font Size */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Font Size</label>
                      <p className="text-xs text-slate-500">Text size in the editor</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min="12"
                        max="24"
                        value={appSettings.editorFontSize}
                        onChange={(e) => updateSettings({ editorFontSize: parseInt(e.target.value) })}
                        className="w-24"
                      />
                      <span className="text-sm text-slate-600 w-8">{appSettings.editorFontSize}px</span>
                    </div>
                  </div>
                  
                  {/* Spellcheck */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Spellcheck</label>
                      <p className="text-xs text-slate-500">Enable browser spellcheck</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ spellcheck: !appSettings.spellcheck })}
                      className={`w-12 h-6 rounded-full transition-colors ${appSettings.spellcheck ? 'bg-teal-500' : 'bg-slate-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${appSettings.spellcheck ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                </div>
              </section>
              
              {/* Writing Features */}
              <section>
                <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-4">Writing Features</h3>
                <div className="space-y-4">
                  {/* Auto-save Interval */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Auto-save Interval</label>
                      <p className="text-xs text-slate-500">How often to save your work</p>
                    </div>
                    <select
                      value={appSettings.autoSaveInterval}
                      onChange={(e) => updateSettings({ autoSaveInterval: parseInt(e.target.value) })}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none text-sm"
                    >
                      <option value="10">Every 10 seconds</option>
                      <option value="30">Every 30 seconds</option>
                      <option value="60">Every 1 minute</option>
                      <option value="120">Every 2 minutes</option>
                      <option value="300">Every 5 minutes</option>
                    </select>
                  </div>
                  
                  {/* Focus Mode */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Focus Mode</label>
                      <p className="text-xs text-slate-500">Enable distraction-free writing</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ focusModeEnabled: !appSettings.focusModeEnabled })}
                      className={`w-12 h-6 rounded-full transition-colors ${appSettings.focusModeEnabled ? 'bg-teal-500' : 'bg-slate-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${appSettings.focusModeEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  
                  {/* Typewriter Mode */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Typewriter Mode</label>
                      <p className="text-xs text-slate-500">Keep cursor centered while typing</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ typewriterMode: !appSettings.typewriterMode })}
                      className={`w-12 h-6 rounded-full transition-colors ${appSettings.typewriterMode ? 'bg-teal-500' : 'bg-slate-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${appSettings.typewriterMode ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                </div>
              </section>
              
              {/* Display Settings */}
              <section>
                <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-4">Display</h3>
                <div className="space-y-4">
                  {/* Word Count */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Show Word Count</label>
                      <p className="text-xs text-slate-500">Display word count in status bar</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ showWordCount: !appSettings.showWordCount })}
                      className={`w-12 h-6 rounded-full transition-colors ${appSettings.showWordCount ? 'bg-teal-500' : 'bg-slate-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${appSettings.showWordCount ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  
                  {/* Reading Time */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Show Reading Time</label>
                      <p className="text-xs text-slate-500">Display estimated reading time</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ showReadingTime: !appSettings.showReadingTime })}
                      className={`w-12 h-6 rounded-full transition-colors ${appSettings.showReadingTime ? 'bg-teal-500' : 'bg-slate-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${appSettings.showReadingTime ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  
                  {/* Character Count */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Show Character Count</label>
                      <p className="text-xs text-slate-500">Display character count in status bar</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ showCharacterCount: !appSettings.showCharacterCount })}
                      className={`w-12 h-6 rounded-full transition-colors ${appSettings.showCharacterCount ? 'bg-teal-500' : 'bg-slate-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${appSettings.showCharacterCount ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  
                  {/* Dark Mode */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Dark Mode</label>
                      <p className="text-xs text-slate-500">Use dark color scheme</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ darkMode: !appSettings.darkMode })}
                      className={`w-12 h-6 rounded-full transition-colors ${appSettings.darkMode ? 'bg-teal-500' : 'bg-slate-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${appSettings.darkMode ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                </div>
              </section>
              
              {/* Sprint Timer Settings */}
              <section>
                <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-4">Writing Sprints</h3>
                <div className="space-y-4">
                  {/* Default Sprint Duration */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Default Duration</label>
                      <p className="text-xs text-slate-500">Timer duration for writing sprints</p>
                    </div>
                    <select
                      value={appSettings.defaultSprintDuration}
                      onChange={(e) => updateSettings({ defaultSprintDuration: parseInt(e.target.value) })}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none text-sm"
                    >
                      <option value="15">15 minutes</option>
                      <option value="25">25 minutes</option>
                      <option value="45">45 minutes</option>
                      <option value="60">60 minutes</option>
                      <option value="90">90 minutes</option>
                    </select>
                  </div>
                  
                  {/* Default Sprint Goal */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Default Word Goal</label>
                      <p className="text-xs text-slate-500">Target words per sprint session</p>
                    </div>
                    <select
                      value={appSettings.defaultSprintGoal}
                      onChange={(e) => updateSettings({ defaultSprintGoal: parseInt(e.target.value) })}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none text-sm"
                    >
                      <option value="250">250 words</option>
                      <option value="500">500 words</option>
                      <option value="750">750 words</option>
                      <option value="1000">1,000 words</option>
                      <option value="1500">1,500 words</option>
                      <option value="2000">2,000 words</option>
                    </select>
                  </div>
                </div>
              </section>
              
              {/* Preview Settings */}
              <section>
                <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-4">Preview Panel</h3>
                <div className="space-y-4">
                  {/* Default Preview Device */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Default Device</label>
                      <p className="text-xs text-slate-500">Device frame for chapter preview</p>
                    </div>
                    <select
                      value={appSettings.defaultPreviewDevice}
                      onChange={(e) => updateSettings({ defaultPreviewDevice: e.target.value as 'ipad' | 'kindle' | 'phone' })}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none text-sm"
                    >
                      <option value="ipad">iPad</option>
                      <option value="kindle">Kindle</option>
                      <option value="phone">Phone</option>
                    </select>
                  </div>
                  
                  {/* Default Preview Font */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Default Font</label>
                      <p className="text-xs text-slate-500">Font used in preview panel</p>
                    </div>
                    <select
                      value={appSettings.defaultPreviewFont}
                      onChange={(e) => updateSettings({ defaultPreviewFont: e.target.value })}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none text-sm"
                    >
                      <option value="Palatino">Palatino</option>
                      <option value="Georgia">Georgia</option>
                      <option value="Merriweather">Merriweather</option>
                      <option value="Times New Roman">Times New Roman</option>
                    </select>
                  </div>
                </div>
              </section>
              
              {/* Backup Settings */}
              <section>
                <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-4">Backup & Storage</h3>
                <div className="space-y-4">
                  {/* Backup Message */}
                  {backupMessage && (
                    <div className={`p-3 rounded-lg text-sm ${
                      backupMessage.type === 'success' 
                        ? 'bg-green-50 text-green-700 border border-green-200' 
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {backupMessage.text}
                    </div>
                  )}
                  
                  {/* Export All Data */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Export Backup</label>
                      <p className="text-xs text-slate-500">Download all books, chapters, and settings as JSON</p>
                    </div>
                    <button 
                      onClick={handleBackupDownload}
                      disabled={isBackingUp}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-teal-600 border border-teal-300 rounded-lg hover:bg-teal-50 transition-colors disabled:opacity-50"
                    >
                      {isBackingUp ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                      {isBackingUp ? 'Exporting...' : 'Export'}
                    </button>
                  </div>
                  
                  {/* Import/Restore Backup */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Restore Backup</label>
                      <p className="text-xs text-slate-500">Import data from a backup file</p>
                    </div>
                    <div>
                      <input
                        ref={restoreInputRef}
                        type="file"
                        accept=".json"
                        onChange={handleRestoreBackup}
                        className="hidden"
                        id="restore-backup-input"
                      />
                      <label 
                        htmlFor="restore-backup-input"
                        className={`flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer ${isRestoring ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        {isRestoring ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                        {isRestoring ? 'Restoring...' : 'Restore'}
                      </label>
                    </div>
                  </div>
                  
                  {/* Auto Backup Toggle */}
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-slate-700">Auto Backup Reminder</label>
                      <p className="text-xs text-slate-500">Remind to backup weekly</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ backupEnabled: !appSettings.backupEnabled })}
                      className={`w-12 h-6 rounded-full transition-colors ${appSettings.backupEnabled ? 'bg-teal-500' : 'bg-slate-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${appSettings.backupEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  
                  {/* Storage Info */}
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-slate-600 mb-1">
                      <HardDrive size={14} />
                      <span className="font-medium">Local Storage</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      All your data is stored locally in your browser using IndexedDB. 
                      Export backups regularly to prevent data loss.
                    </p>
                  </div>
                </div>
              </section>
              
              {/* Keyboard Shortcuts */}
              <section>
                <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-4">Keyboard Shortcuts</h3>
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Save</span>
                      <kbd className="px-2 py-0.5 bg-white border rounded text-xs">Ctrl+S</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">New Chapter</span>
                      <kbd className="px-2 py-0.5 bg-white border rounded text-xs">Ctrl+N</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Focus Mode</span>
                      <kbd className="px-2 py-0.5 bg-white border rounded text-xs">Ctrl+Shift+F</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Scene Break</span>
                      <kbd className="px-2 py-0.5 bg-white border rounded text-xs">Ctrl+Shift+8</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Bold</span>
                      <kbd className="px-2 py-0.5 bg-white border rounded text-xs">Ctrl+B</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Italic</span>
                      <kbd className="px-2 py-0.5 bg-white border rounded text-xs">Ctrl+I</kbd>
                    </div>
                  </div>
                </div>
              </section>
              
              {/* About */}
              <section>
                <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wide mb-4">About</h3>
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="text-center">
                    <h4 className="font-semibold text-slate-800">Slate</h4>
                    <p className="text-sm text-slate-500">Version 1.0.0</p>
                    <p className="text-xs text-slate-400 mt-2">A distraction-free writing environment for authors</p>
                  </div>
                </div>
              </section>
            </div>
            
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200">
              <p className="text-xs text-slate-400">Settings auto-save</p>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <User size={20} className="text-teal-500" />
                <h2 className="text-lg font-semibold text-slate-800">Edit Profile</h2>
              </div>
              <button
                onClick={() => setShowProfileModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Avatar Preview */}
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-teal-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {userName.charAt(0).toUpperCase()}
                </div>
              </div>
              
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  placeholder="Your name"
                />
              </div>
              
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  placeholder="your@email.com"
                />
              </div>
              
              <p className="text-xs text-slate-500 mt-4">
                Your profile information is stored locally on this device.
              </p>
            </div>
            
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-200">
              <button
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
              >
                Save Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notes Modal */}
      {showNotes && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <NotebookPen size={20} className="text-purple-500" />
                <h2 className="text-lg font-semibold text-slate-800">Notes</h2>
                <span className="text-sm text-slate-500">({notes.length} notes)</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={addNote}
                  className="flex items-center gap-1 px-3 py-1.5 bg-purple-500 text-white rounded-lg hover:bg-purple-600 text-sm"
                >
                  <Plus size={16} />
                  New Note
                </button>
                <button
                  onClick={() => {
                    setShowNotes(false);
                    setSelectedNote(null);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            
            <div className="flex-1 flex overflow-hidden">
              {/* Sidebar - Notes List */}
              <div className="w-72 border-r border-slate-200 flex flex-col bg-slate-50">
                {/* Search & Filter */}
                <div className="p-3 space-y-2 border-b border-slate-200">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input
                      type="text"
                      value={noteSearch}
                      onChange={(e) => setNoteSearch(e.target.value)}
                      placeholder="Search notes..."
                      className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:border-purple-500 focus:outline-none"
                    />
                  </div>
                  <select
                    value={noteFilter}
                    onChange={(e) => setNoteFilter(e.target.value as NoteCategory | 'all')}
                    className="w-full px-2 py-1.5 text-sm border border-slate-300 rounded-lg focus:border-purple-500 focus:outline-none"
                  >
                    <option value="all">All Categories</option>
                    {NOTE_CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
                
                {/* Notes List */}
                <div className="flex-1 overflow-auto">
                  {filteredNotes.length === 0 ? (
                    <div className="p-4 text-center text-slate-400">
                      <NotebookPen className="mx-auto mb-2" size={24} />
                      <p className="text-sm">No notes yet</p>
                    </div>
                  ) : (
                    filteredNotes.map(note => {
                      const category = NOTE_CATEGORIES.find(c => c.value === note.category);
                      return (
                        <div
                          key={note.id}
                          onClick={() => setSelectedNote(note)}
                          className={`p-3 border-b border-slate-200 cursor-pointer hover:bg-white transition-colors group ${
                            selectedNote?.id === note.id ? 'bg-white border-l-2 border-l-purple-500' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-medium text-slate-800 text-sm truncate flex-1">
                              {note.title || 'Untitled'}
                            </h4>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNote(note.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-red-500"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                            {note.content || 'Empty note...'}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`text-xs px-1.5 py-0.5 rounded ${category?.color || 'bg-slate-100 text-slate-600'}`}>
                              {category?.label || 'General'}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
              
              {/* Main - Note Editor */}
              <div className="flex-1 flex flex-col">
                {selectedNote ? (
                  <>
                    {/* Note Header */}
                    <div className="p-4 border-b border-slate-200 space-y-3">
                      <input
                        type="text"
                        value={selectedNote.title}
                        onChange={(e) => updateNote(selectedNote.id, { title: e.target.value })}
                        className="w-full text-xl font-semibold text-slate-800 border-none focus:outline-none bg-transparent"
                        placeholder="Note title..."
                      />
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-500">Category:</span>
                        <div className="flex gap-1 flex-wrap">
                          {NOTE_CATEGORIES.map(cat => (
                            <button
                              key={cat.value}
                              onClick={() => updateNote(selectedNote.id, { category: cat.value })}
                              className={`px-2 py-0.5 text-xs rounded transition-colors ${
                                selectedNote.category === cat.value 
                                  ? cat.color + ' ring-2 ring-offset-1 ring-purple-400' 
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    {/* Note Content */}
                    <div className="flex-1 p-4">
                      <textarea
                        value={selectedNote.content}
                        onChange={(e) => updateNote(selectedNote.id, { content: e.target.value })}
                        className="w-full h-full resize-none border-none focus:outline-none text-slate-700 leading-relaxed"
                        placeholder="Start writing your note..."
                      />
                    </div>
                    
                    {/* Note Footer */}
                    <div className="px-4 py-2 border-t border-slate-200 text-xs text-slate-400 flex justify-between">
                      <span>Last updated: {new Date(selectedNote.updatedAt).toLocaleString()}</span>
                      <button
                        onClick={() => deleteNote(selectedNote.id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        Delete note
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-slate-400">
                    <div className="text-center">
                      <NotebookPen className="mx-auto mb-3" size={48} />
                      <p className="text-lg font-medium">Select a note</p>
                      <p className="text-sm mt-1">Or create a new one to get started</p>
                      <button
                        onClick={addNote}
                        className="mt-4 flex items-center gap-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 mx-auto"
                      >
                        <Plus size={16} />
                        New Note
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close dropdowns */}
      {(showTasks || showUserMenu) && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setShowTasks(false);
            setShowUserMenu(false);
          }}
        />
      )}
    </div>
  );
}

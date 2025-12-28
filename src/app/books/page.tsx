'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useBookStore } from '@/store';
import { BookPlus, FileText, Trash2, Clock, Search, SortAsc, SortDesc, Grid, List, Image as ImageIcon, X, BookOpen, PenTool, Calendar, MoreVertical, Edit3, Eye, Upload, Link } from 'lucide-react';
import { ConfirmModal } from '@/components/ConfirmModal';
import { WelcomeBackNotification } from '@/components/WelcomeBackNotification';

type SortOption = 'updated' | 'created' | 'title' | 'author';
type SortDirection = 'asc' | 'desc';
type ViewMode = 'grid' | 'list';

export default function LibraryPage() {
  const router = useRouter();
  const { books, isLoading, loadBooks, createBook, deleteBook, updateBook } = useBookStore();
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newGenre, setNewGenre] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('updated');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [editingCover, setEditingCover] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [coverInputMode, setCoverInputMode] = useState<'url' | 'upload'>('upload');
  const [isUploading, setIsUploading] = useState(false);
  const [newlyCreatedBookId, setNewlyCreatedBookId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; bookId: string | null }>({ isOpen: false, bookId: null });
  
  // New book creation flow states
  const [creationStep, setCreationStep] = useState<'cover' | 'confirm' | 'ready' | null>(null);
  const [createdBookData, setCreatedBookData] = useState<{ id: string; title: string; author: string } | null>(null);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const handleCreateBook = async () => {
    const title = newTitle.trim() || 'Untitled Manuscript';
    const author = newAuthor.trim();
    const book = await createBook(title);
    // Update with additional fields if provided
    if (author || newGenre.trim()) {
      await updateBook({ ...book, author: author || undefined, genre: newGenre.trim() || undefined });
    }
    
    // Store created book data for the confirmation flow
    setCreatedBookData({ id: book.id, title, author });
    setNewTitle('');
    setNewAuthor('');
    setNewGenre('');
    setIsCreating(false);
    
    // Start the creation flow - first show cover upload
    setCreationStep('cover');
    setNewlyCreatedBookId(book.id);
    setEditingCover(book.id);
    setCoverUrl('');
  };

  // Calculate statistics
  const totalManuscripts = books.length;
  const recentlyUpdated = books.filter(book => {
    const updated = new Date(book.updatedAt);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return updated > weekAgo;
  }).length;

  const handleOpenBook = (id: string) => {
    router.push(`/studio/${id}/write`);
  };

  const handleDeleteBook = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirm({ isOpen: true, bookId: id });
  };

  const confirmDeleteBook = async () => {
    if (deleteConfirm.bookId) {
      await deleteBook(deleteConfirm.bookId);
    }
    setDeleteConfirm({ isOpen: false, bookId: null });
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Filter and sort books
  const filteredAndSortedBooks = useMemo(() => {
    let filtered = books;
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = books.filter(book => 
        book.title.toLowerCase().includes(query) ||
        book.author?.toLowerCase().includes(query) ||
        book.genre?.toLowerCase().includes(query) ||
        book.description?.toLowerCase().includes(query)
      );
    }
    
    // Sort
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'updated':
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        case 'created':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'author':
          comparison = (a.author || '').localeCompare(b.author || '');
          break;
      }
      return sortDirection === 'desc' ? -comparison : comparison;
    });
    
    return sorted;
  }, [books, searchQuery, sortBy, sortDirection]);

  const handleSetCover = async (bookId: string) => {
    const book = books.find(b => b.id === bookId);
    if (book && coverUrl.trim()) {
      await updateBook({ ...book, coverUrl: coverUrl.trim() });
    }
    // If this is part of the creation flow, go to confirmation step
    if (creationStep === 'cover' && newlyCreatedBookId === bookId) {
      setEditingCover(null);
      setCoverUrl('');
      setCoverInputMode('upload');
      setCreationStep('confirm');
    } else if (newlyCreatedBookId === bookId) {
      setNewlyCreatedBookId(null);
      setEditingCover(null);
      setCoverUrl('');
      setCoverInputMode('upload');
      router.push(`/studio/${bookId}/write`);
    } else {
      setEditingCover(null);
      setCoverUrl('');
      setCoverInputMode('upload');
    }
  };

  const handleCloseCoverModal = () => {
    // If this is part of the creation flow, go to confirmation step (user skipped cover)
    if (creationStep === 'cover' && newlyCreatedBookId && editingCover === newlyCreatedBookId) {
      setEditingCover(null);
      setCoverUrl('');
      setCoverInputMode('upload');
      setCreationStep('confirm');
    } else if (newlyCreatedBookId && editingCover === newlyCreatedBookId) {
      const bookId = newlyCreatedBookId;
      setNewlyCreatedBookId(null);
      setEditingCover(null);
      setCoverUrl('');
      setCoverInputMode('upload');
      router.push(`/studio/${bookId}/write`);
    } else {
      setEditingCover(null);
      setCoverUrl('');
      setCoverInputMode('upload');
    }
  };

  // Handle confirmation step - user wants to make changes
  const handleMakeChanges = () => {
    if (createdBookData) {
      // Go back to the cover editing step where user can also update details
      setCreationStep('cover');
      setEditingCover(createdBookData.id);
      const book = books.find(b => b.id === createdBookData.id);
      setCoverUrl(book?.coverUrl || '');
    }
  };

  // Handle updating book details during creation flow
  const handleUpdateCreatedBook = async () => {
    if (createdBookData) {
      const book = books.find(b => b.id === createdBookData.id);
      if (book) {
        await updateBook({
          ...book,
          title: newTitle.trim() || book.title,
          author: newAuthor.trim() || undefined,
          genre: newGenre.trim() || undefined,
        });
        // Update the stored book data
        setCreatedBookData({
          ...createdBookData,
          title: newTitle.trim() || book.title,
          author: newAuthor.trim(),
        });
      }
      setNewTitle('');
      setNewAuthor('');
      setNewGenre('');
      setIsCreating(false);
      setCreationStep('confirm');
    }
  };

  // Handle confirmation step - user is satisfied, proceed to ready step
  const handleLooksGood = () => {
    setCreationStep('ready');
  };

  // Handle ready step - start writing
  const handleStartWriting = () => {
    if (createdBookData) {
      const bookId = createdBookData.id;
      setCreationStep(null);
      setCreatedBookData(null);
      setNewlyCreatedBookId(null);
      router.push(`/studio/${bookId}/write`);
    }
  };

  // Get display name for the author
  const getAuthorDisplayName = () => {
    if (createdBookData?.author) {
      return createdBookData.author;
    }
    // TODO: Get username from user profile when auth is implemented
    return 'Writer';
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setCoverUrl(dataUrl);
        setIsUploading(false);
      };
      reader.onerror = () => {
        alert('Failed to read file');
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert('Failed to process image');
      setIsUploading(false);
    }
  };

  const handleRemoveCover = async (bookId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const book = books.find(b => b.id === bookId);
    if (book) {
      await updateBook({ ...book, coverUrl: undefined });
    }
  };

  const toggleSortDirection = () => {
    setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image 
              src="/icon.svg" 
              alt="Slate logo" 
              width={40}
              height={40}
              className="rounded-xl shadow-lg"
            />
            <div>
              <h1 className="text-xl font-bold text-slate-800">Slate</h1>
              <p className="text-xs text-slate-500">Your Writing Studio</p>
            </div>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98]"
          >
            <BookPlus size={18} />
            <span className="font-medium">New Manuscript</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Statistics Cards */}
        {books.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <BookOpen className="text-blue-600" size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{totalManuscripts}</p>
                  <p className="text-sm text-slate-500">Total Manuscripts</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <PenTool className="text-green-600" size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">{recentlyUpdated}</p>
                  <p className="text-sm text-slate-500">Active This Week</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Calendar className="text-purple-600" size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">
                    {books.length > 0 ? formatDate(books.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0].updatedAt) : '-'}
                  </p>
                  <p className="text-sm text-slate-500">Last Activity</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800">Your Manuscripts</h2>
          <span className="text-sm text-slate-500">{filteredAndSortedBooks.length} {filteredAndSortedBooks.length === 1 ? 'manuscript' : 'manuscripts'}</span>
        </div>

        {/* Search and Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, author, or genre..."
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none bg-white shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
          
          {/* Sort */}
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none bg-white text-sm shadow-sm cursor-pointer"
            >
              <option value="updated">Last Updated</option>
              <option value="created">Date Created</option>
              <option value="title">Title</option>
              <option value="author">Author</option>
            </select>
            <button
              onClick={toggleSortDirection}
              className="p-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors bg-white shadow-sm"
              title={sortDirection === 'asc' ? 'Ascending' : 'Descending'}
            >
              {sortDirection === 'asc' ? <SortAsc size={18} className="text-slate-600" /> : <SortDesc size={18} className="text-slate-600" />}
            </button>
          </div>
          
          {/* View Mode */}
          <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-3 transition-all ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'hover:bg-slate-50 text-slate-600'}`}
              title="Grid view"
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-3 transition-all ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'hover:bg-slate-50 text-slate-600'}`}
              title="List view"
            >
              <List size={18} />
            </button>
          </div>
        </div>

        {/* Results count */}
        {searchQuery && (
          <p className="text-sm text-slate-500 mb-4">
            {filteredAndSortedBooks.length} {filteredAndSortedBooks.length === 1 ? 'result' : 'results'} for &quot;{searchQuery}&quot;
          </p>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500">Loading your manuscripts...</p>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="text-blue-500" size={40} />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Start Your Writing Journey</h3>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">Create your first manuscript and bring your stories to life. Your creative adventure begins here.</p>
            <button
              onClick={() => setIsCreating(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 font-medium"
            >
              Create Your First Manuscript
            </button>
          </div>
        ) : filteredAndSortedBooks.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="text-slate-400" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">No results found</h3>
            <p className="text-slate-500">Try adjusting your search or filter criteria.</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredAndSortedBooks.map((book) => (
              <div
                key={book.id}
                onClick={() => handleOpenBook(book.id)}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden cursor-pointer hover:border-blue-300 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 group hover:-translate-y-1"
              >
                {/* Cover Image */}
                <div className={`relative bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 ${book.coverUrl ? '' : 'h-44'}`}>
                  {book.coverUrl ? (
                    <Image
                      src={book.coverUrl}
                      alt={book.title}
                      width={300}
                      height={400}
                      className="w-full h-auto object-contain"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <FileText className="text-slate-300" size={48} />
                      <span className="text-xs text-slate-400 mt-2">No cover</span>
                    </div>
                  )}
                  {/* Hover Actions */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenBook(book.id);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 transition-colors"
                      >
                        <Edit3 size={14} />
                        Edit
                      </button>
                      <div className="flex gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCover(book.id);
                            setCoverUrl(book.coverUrl || '');
                          }}
                          className="p-2 bg-white/90 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-white transition-colors"
                          title="Set cover"
                        >
                          <ImageIcon size={14} />
                        </button>
                        <button
                          onClick={(e) => handleDeleteBook(book.id, e)}
                          className="p-2 bg-white/90 rounded-lg text-slate-600 hover:text-red-500 hover:bg-white transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                  {/* Genre Badge */}
                  {book.genre && (
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-slate-600">
                        {book.genre}
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  <h3 className="font-semibold text-slate-800 mb-1 truncate group-hover:text-blue-600 transition-colors">{book.title}</h3>
                  {book.author && (
                    <p className="text-sm text-slate-500 mb-3 truncate">by {book.author}</p>
                  )}
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock size={12} />
                    <span>Updated {formatDate(book.updatedAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAndSortedBooks.map((book) => (
              <div
                key={book.id}
                onClick={() => handleOpenBook(book.id)}
                className="bg-white rounded-xl border border-slate-200 p-4 cursor-pointer hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-200 group flex items-center gap-4"
              >
                {/* Cover thumbnail */}
                <div className="w-14 h-20 bg-gradient-to-br from-slate-100 to-slate-50 rounded-lg flex-shrink-0 overflow-hidden border border-slate-200">
                  {book.coverUrl ? (
                    <Image
                      src={book.coverUrl}
                      alt={book.title}
                      width={56}
                      height={80}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FileText className="text-slate-300" size={24} />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 truncate group-hover:text-blue-600 transition-colors">{book.title}</h3>
                  {book.author && (
                    <p className="text-sm text-slate-500 truncate">by {book.author}</p>
                  )}
                  {book.genre && (
                    <span className="inline-block mt-1.5 px-2 py-0.5 bg-slate-100 rounded text-xs text-slate-500">{book.genre}</span>
                  )}
                </div>
                
                <div className="text-sm text-slate-400 flex-shrink-0 hidden sm:flex items-center gap-1.5">
                  <Clock size={14} />
                  {formatDate(book.updatedAt)}
                </div>
                
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingCover(book.id);
                      setCoverUrl(book.coverUrl || '');
                    }}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Set cover"
                  >
                    <ImageIcon size={16} />
                  </button>
                  <button
                    onClick={(e) => handleDeleteBook(book.id, e)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <BookPlus className="text-blue-600" size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Create New Manuscript</h3>
                <p className="text-sm text-slate-500">Start your next story</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Title *</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Enter manuscript title..."
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateBook()}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Author</label>
                <input
                  type="text"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="Your pen name..."
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Genre</label>
                <select
                  value={newGenre}
                  onChange={(e) => setNewGenre(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all cursor-pointer bg-white"
                >
                  <option value="">Select a genre...</option>
                  <option value="Fantasy">Fantasy</option>
                  <option value="Science Fiction">Science Fiction</option>
                  <option value="Romance">Romance</option>
                  <option value="Mystery">Mystery</option>
                  <option value="Thriller">Thriller</option>
                  <option value="Horror">Horror</option>
                  <option value="Literary Fiction">Literary Fiction</option>
                  <option value="Historical Fiction">Historical Fiction</option>
                  <option value="Young Adult">Young Adult</option>
                  <option value="Non-Fiction">Non-Fiction</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
              <button
                onClick={() => {
                  setIsCreating(false);
                  setNewTitle('');
                  setNewAuthor('');
                  setNewGenre('');
                }}
                className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateBook}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/25 font-medium"
              >
                Create Manuscript
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cover Edit Modal */}
      {editingCover && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <ImageIcon className="text-purple-600" size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  {newlyCreatedBookId === editingCover ? 'Add a Cover Image' : 'Set Cover Image'}
                </h3>
                <p className="text-sm text-slate-500">
                  {newlyCreatedBookId === editingCover 
                    ? 'Upload a cover for your new manuscript (or skip for now)' 
                    : 'Add a visual for your manuscript'}
                </p>
              </div>
            </div>

            {/* Toggle between Upload and URL */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setCoverInputMode('upload')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all ${
                  coverInputMode === 'upload'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Upload size={16} />
                Upload Image
              </button>
              <button
                onClick={() => setCoverInputMode('url')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all ${
                  coverInputMode === 'url'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Link size={16} />
                Image URL
              </button>
            </div>
            
            {coverInputMode === 'upload' ? (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Upload from your device</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="cover-upload"
                  />
                  <label
                    htmlFor="cover-upload"
                    className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                      coverUrl ? 'border-blue-300 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
                    }`}
                  >
                    {isUploading ? (
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 border-3 border-blue-200 border-t-blue-500 rounded-full animate-spin mb-2"></div>
                        <span className="text-sm text-slate-500">Processing...</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="text-slate-400 mb-2" size={24} />
                        <span className="text-sm text-slate-600 font-medium">Click to upload</span>
                        <span className="text-xs text-slate-400 mt-1">PNG, JPG, GIF up to 5MB</span>
                      </>
                    )}
                  </label>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Image URL</label>
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="https://example.com/cover.jpg"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleSetCover(editingCover)}
                />
              </div>
            )}
            
            {coverUrl && (
              <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-xs font-medium text-slate-500 mb-3">Preview</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverUrl}
                  alt="Cover preview"
                  loading="lazy"
                  className="max-h-48 mx-auto rounded-lg shadow-md"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            )}
            
            <div className="flex justify-between mt-6 pt-4 border-t border-slate-100">
              <button
                onClick={() => {
                  const book = books.find(b => b.id === editingCover);
                  if (book?.coverUrl) {
                    handleRemoveCover(editingCover!, { stopPropagation: () => {} } as React.MouseEvent);
                  }
                  handleCloseCoverModal();
                }}
                className="px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
              >
                Remove Cover
              </button>
              <div className="flex gap-3">
                <button
                  onClick={handleCloseCoverModal}
                  className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors font-medium"
                >
                  {newlyCreatedBookId === editingCover ? 'Skip' : 'Cancel'}
                </button>
                <button
                  onClick={() => handleSetCover(editingCover)}
                  disabled={!coverUrl.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/25 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Cover
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        title="Delete Manuscript"
        message="Are you sure you want to delete this manuscript? This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={confirmDeleteBook}
        onCancel={() => setDeleteConfirm({ isOpen: false, bookId: null })}
      />

      {/* Confirmation Step Modal */}
      {creationStep === 'confirm' && createdBookData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Edit3 className="text-blue-600" size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Review Your Manuscript</h3>
              <p className="text-slate-500">
                Would you like to make any changes to your manuscript details?
              </p>
            </div>

            {/* Current details preview */}
            <div className="bg-slate-50 rounded-xl p-4 mb-6 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Title</span>
                <span className="font-medium text-slate-800">{createdBookData.title}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Pen Name</span>
                <span className="font-medium text-slate-800">{createdBookData.author || 'Not set'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Cover</span>
                <span className="font-medium text-slate-800">
                  {books.find(b => b.id === createdBookData.id)?.coverUrl ? 'Added' : 'Not set'}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-500 text-center mb-6">
              You can change these now or later from the editor.
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleMakeChanges}
                className="flex-1 px-5 py-3 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium"
              >
                Make Changes
              </button>
              <button
                onClick={handleLooksGood}
                className="flex-1 px-5 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/25 font-medium"
              >
                Looks Good!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ready to Start Writing Modal */}
      {creationStep === 'ready' && createdBookData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/30">
              <PenTool className="text-white" size={36} />
            </div>
            
            <h3 className="text-2xl font-bold text-slate-800 mb-3">
              Ready to Write, {getAuthorDisplayName()}?
            </h3>
            
            <p className="text-slate-500 mb-8">
              Your manuscript <span className="font-semibold text-slate-700">&quot;{createdBookData.title}&quot;</span> is all set up and waiting for your words.
            </p>

            <button
              onClick={handleStartWriting}
              className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/30 font-semibold text-lg flex items-center justify-center gap-2"
            >
              <BookOpen size={22} />
              Start Writing &quot;{createdBookData.title}&quot;
            </button>

            <button
              onClick={() => {
                setCreationStep(null);
                setCreatedBookData(null);
                setNewlyCreatedBookId(null);
              }}
              className="mt-4 text-sm text-slate-500 hover:text-slate-700 transition-colors"
            >
              I&apos;ll start later
            </button>
          </div>
        </div>
      )}

      {/* Welcome Back Notification */}
      <WelcomeBackNotification currentPath="/books" />
    </div>
  );
}

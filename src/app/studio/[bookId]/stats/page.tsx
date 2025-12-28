'use client';

import { useState, useMemo, useEffect } from 'react';
import { useBookStore } from '@/store';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Clock, 
  Target, 
  Award,
  FileText,
  PenTool,
  Flame,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

type TimeRange = '7days' | '30days' | '90days' | 'all';

export default function StatsPage() {
  const { currentBook, chapters, writingHistory, loadWritingHistory } = useBookStore();
  const [timeRange, setTimeRange] = useState<TimeRange>('30days');
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    if (currentBook) {
      loadWritingHistory(currentBook.id);
    }
  }, [currentBook, loadWritingHistory]);

  // Calculate total words across all chapters
  const totalWords = useMemo(() => {
    return chapters.reduce((total, chapter) => {
      const chapterWords = chapter.doc.blocks.reduce((count, block) => {
        if (block.type === 'paragraph' || block.type === 'heading') {
          const text = block.spans.map(s => s.text).join('');
          return count + (text.trim() ? text.trim().split(/\s+/).length : 0);
        }
        return count;
      }, 0);
      return total + chapterWords;
    }, 0);
  }, [chapters]);

  // Filter writing history by time range
  const filteredHistory = useMemo(() => {
    if (!writingHistory.length) return [];
    
    const now = new Date();
    let startDate: Date;
    
    switch (timeRange) {
      case '7days':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30days':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90days':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        return writingHistory;
    }
    
    return writingHistory.filter(h => new Date(h.date) >= startDate);
  }, [writingHistory, timeRange]);

  // Calculate statistics
  const stats = useMemo(() => {
    const wordsInPeriod = filteredHistory.reduce((sum, h) => sum + h.wordsWritten, 0);
    const minutesInPeriod = filteredHistory.reduce((sum, h) => sum + h.minutesWritten, 0);
    const daysWritten = filteredHistory.filter(h => h.wordsWritten > 0).length;
    const goalsMetCount = filteredHistory.filter(h => h.goalMet).length;
    const avgWordsPerDay = daysWritten > 0 ? Math.round(wordsInPeriod / daysWritten) : 0;
    const avgWordsPerMinute = minutesInPeriod > 0 ? Math.round(wordsInPeriod / minutesInPeriod) : 0;
    
    // Calculate streak
    let currentStreak = 0;
    const sortedHistory = [...writingHistory].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    const today = new Date().toISOString().split('T')[0];
    for (const entry of sortedHistory) {
      const entryDate = entry.date;
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - currentStreak);
      const expected = expectedDate.toISOString().split('T')[0];
      
      if (entryDate === expected && entry.wordsWritten > 0) {
        currentStreak++;
      } else if (currentStreak === 0 && entryDate === today) {
        continue;
      } else {
        break;
      }
    }
    
    // Best day
    const bestDay = filteredHistory.reduce((best, h) => 
      h.wordsWritten > (best?.wordsWritten || 0) ? h : best
    , filteredHistory[0]);
    
    return {
      wordsInPeriod,
      minutesInPeriod,
      daysWritten,
      goalsMetCount,
      avgWordsPerDay,
      avgWordsPerMinute,
      currentStreak,
      bestDay,
      goalPercentage: currentBook?.goals.manuscriptWordTarget 
        ? Math.round((totalWords / currentBook.goals.manuscriptWordTarget) * 100)
        : 0,
    };
  }, [filteredHistory, writingHistory, totalWords, currentBook]);

  // Generate calendar data for the current month
  const calendarData = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days: { date: string; words: number; isCurrentMonth: boolean }[] = [];
    
    // Previous month days
    for (let i = startingDay - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      const dateStr = date.toISOString().split('T')[0];
      const entry = writingHistory.find(h => h.date === dateStr);
      days.push({
        date: dateStr,
        words: entry?.wordsWritten || 0,
        isCurrentMonth: false,
      });
    }
    
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateStr = date.toISOString().split('T')[0];
      const entry = writingHistory.find(h => h.date === dateStr);
      days.push({
        date: dateStr,
        words: entry?.wordsWritten || 0,
        isCurrentMonth: true,
      });
    }
    
    // Next month days
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const date = new Date(year, month + 1, i);
      const dateStr = date.toISOString().split('T')[0];
      const entry = writingHistory.find(h => h.date === dateStr);
      days.push({
        date: dateStr,
        words: entry?.wordsWritten || 0,
        isCurrentMonth: false,
      });
    }
    
    return days;
  }, [currentMonth, writingHistory]);

  // Get color intensity based on word count
  const getHeatmapColor = (words: number) => {
    if (words === 0) return 'bg-canvas-100';
    if (words < 250) return 'bg-teal-200';
    if (words < 500) return 'bg-teal-300';
    if (words < 1000) return 'bg-teal-400';
    if (words < 2000) return 'bg-teal-500';
    return 'bg-teal-600';
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  // Chart data for last 7 days
  const chartData = useMemo(() => {
    const last7Days: { date: string; words: number; label: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const entry = writingHistory.find(h => h.date === dateStr);
      last7Days.push({
        date: dateStr,
        words: entry?.wordsWritten || 0,
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      });
    }
    return last7Days;
  }, [writingHistory]);

  const maxChartWords = Math.max(...chartData.map(d => d.words), 1);

  return (
    <div className="h-full overflow-auto bg-canvas-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-ink-800">Writing Statistics</h1>
            <p className="text-ink-500">Track your progress and writing habits</p>
          </div>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as TimeRange)}
            className="px-3 py-2 border border-canvas-300 rounded-lg focus:border-accent-500 focus:outline-none bg-white text-sm"
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-canvas-200 p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                <FileText className="text-teal-600" size={20} />
              </div>
              <span className="text-sm text-ink-500">Total Words</span>
            </div>
            <p className="text-2xl font-bold text-ink-800">{totalWords.toLocaleString()}</p>
            {currentBook?.goals.manuscriptWordTarget && (
              <p className="text-xs text-ink-400 mt-1">
                {stats.goalPercentage}% of {currentBook.goals.manuscriptWordTarget.toLocaleString()} goal
              </p>
            )}
          </div>

          <div className="bg-white rounded-xl border border-canvas-200 p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-blue-600" size={20} />
              </div>
              <span className="text-sm text-ink-500">Words This Period</span>
            </div>
            <p className="text-2xl font-bold text-ink-800">{stats.wordsInPeriod.toLocaleString()}</p>
            <p className="text-xs text-ink-400 mt-1">
              Avg {stats.avgWordsPerDay.toLocaleString()} per day
            </p>
          </div>

          <div className="bg-white rounded-xl border border-canvas-200 p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Flame className="text-orange-600" size={20} />
              </div>
              <span className="text-sm text-ink-500">Current Streak</span>
            </div>
            <p className="text-2xl font-bold text-ink-800">{stats.currentStreak} days</p>
            <p className="text-xs text-ink-400 mt-1">
              Keep writing daily!
            </p>
          </div>

          <div className="bg-white rounded-xl border border-canvas-200 p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Award className="text-purple-600" size={20} />
              </div>
              <span className="text-sm text-ink-500">Goals Met</span>
            </div>
            <p className="text-2xl font-bold text-ink-800">{stats.goalsMetCount}</p>
            <p className="text-xs text-ink-400 mt-1">
              Out of {stats.daysWritten} writing days
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Weekly Chart */}
          <div className="bg-white rounded-xl border border-canvas-200 p-6">
            <h2 className="text-lg font-medium text-ink-700 mb-4 flex items-center gap-2">
              <BarChart3 size={20} className="text-accent-500" />
              Last 7 Days
            </h2>
            <div className="flex items-end gap-2 h-40">
              {chartData.map((day, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-canvas-100 rounded-t relative" style={{ height: '120px' }}>
                    <div
                      className="absolute bottom-0 w-full bg-teal-500 rounded-t transition-all"
                      style={{ height: `${(day.words / maxChartWords) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-ink-400">{day.label}</span>
                  <span className="text-xs font-medium text-ink-600">{day.words}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Progress Ring */}
          <div className="bg-white rounded-xl border border-canvas-200 p-6">
            <h2 className="text-lg font-medium text-ink-700 mb-4 flex items-center gap-2">
              <Target size={20} className="text-accent-500" />
              Manuscript Progress
            </h2>
            <div className="flex items-center justify-center py-4">
              <div className="relative w-40 h-40">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-canvas-200"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 70}
                    strokeDashoffset={2 * Math.PI * 70 * (1 - Math.min(stats.goalPercentage, 100) / 100)}
                    strokeLinecap="round"
                    className="text-teal-500 transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-ink-800">{stats.goalPercentage}%</span>
                  <span className="text-sm text-ink-500">Complete</span>
                </div>
              </div>
            </div>
            <div className="text-center mt-2">
              <p className="text-sm text-ink-600">
                {totalWords.toLocaleString()} / {(currentBook?.goals.manuscriptWordTarget || 50000).toLocaleString()} words
              </p>
              <p className="text-xs text-ink-400 mt-1">
                {Math.max(0, (currentBook?.goals.manuscriptWordTarget || 50000) - totalWords).toLocaleString()} words remaining
              </p>
            </div>
          </div>
        </div>

        {/* Writing Calendar */}
        <div className="bg-white rounded-xl border border-canvas-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-ink-700 flex items-center gap-2">
              <Calendar size={20} className="text-accent-500" />
              Writing Calendar
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-1 hover:bg-canvas-100 rounded transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-medium text-ink-700 w-32 text-center">
                {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button
                onClick={() => navigateMonth('next')}
                className="p-1 hover:bg-canvas-100 rounded transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs text-ink-400 py-2">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {calendarData.map((day, i) => (
              <div
                key={i}
                className={`aspect-square rounded-lg flex items-center justify-center text-xs relative group cursor-default ${
                  day.isCurrentMonth ? getHeatmapColor(day.words) : 'bg-canvas-50 opacity-50'
                }`}
                title={`${day.date}: ${day.words} words`}
              >
                <span className={day.isCurrentMonth ? 'text-ink-700' : 'text-ink-300'}>
                  {new Date(day.date).getDate()}
                </span>
                {day.words > 0 && (
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-ink-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                    {day.words.toLocaleString()} words
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="flex items-center justify-end gap-2 mt-4">
            <span className="text-xs text-ink-400">Less</span>
            <div className="flex gap-1">
              <div className="w-4 h-4 rounded bg-canvas-100" />
              <div className="w-4 h-4 rounded bg-teal-200" />
              <div className="w-4 h-4 rounded bg-teal-300" />
              <div className="w-4 h-4 rounded bg-teal-400" />
              <div className="w-4 h-4 rounded bg-teal-500" />
              <div className="w-4 h-4 rounded bg-teal-600" />
            </div>
            <span className="text-xs text-ink-400">More</span>
          </div>
        </div>

        {/* Chapter Breakdown */}
        <div className="bg-white rounded-xl border border-canvas-200 p-6">
          <h2 className="text-lg font-medium text-ink-700 mb-4 flex items-center gap-2">
            <PenTool size={20} className="text-accent-500" />
            Chapter Breakdown
          </h2>
          <div className="space-y-3">
            {chapters.map((chapter) => {
              const chapterWords = chapter.doc.blocks.reduce((count, block) => {
                if (block.type === 'paragraph' || block.type === 'heading') {
                  const text = block.spans.map(s => s.text).join('');
                  return count + (text.trim() ? text.trim().split(/\s+/).length : 0);
                }
                return count;
              }, 0);
              const percentage = totalWords > 0 ? (chapterWords / totalWords) * 100 : 0;
              
              return (
                <div key={chapter.id} className="flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-ink-700 truncate">{chapter.title}</span>
                      <span className="text-sm text-ink-500">{chapterWords.toLocaleString()} words</span>
                    </div>
                    <div className="h-2 bg-canvas-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-500 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            {chapters.length === 0 && (
              <p className="text-center text-ink-400 py-8">No chapters yet. Start writing!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

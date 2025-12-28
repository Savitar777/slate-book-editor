'use client';

import { useState, useEffect } from 'react';
import { 
  Target, 
  X, 
  TrendingUp, 
  Edit2, 
  Check,
  Calendar,
  Flame,
} from 'lucide-react';
import type { GoalSettings } from '@/domain/types';

interface GoalsPanelProps {
  goals: GoalSettings;
  totalWords: number;
  todayWords: number;
  onUpdateGoals: (goals: GoalSettings) => void;
  onClose: () => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function GoalsPanel({
  goals,
  totalWords,
  todayWords,
  onUpdateGoals,
  onClose,
}: GoalsPanelProps) {
  const [activeTab, setActiveTab] = useState<'goal' | 'habit'>('goal');
  const [isEditing, setIsEditing] = useState(false);
  const [editedGoals, setEditedGoals] = useState(goals);

  // Sync editedGoals when goals prop changes
  useEffect(() => {
    setEditedGoals(goals);
  }, [goals]);

  const bookProgress = Math.min((totalWords / goals.manuscriptWordTarget) * 100, 100);
  const dailyProgress = Math.min((todayWords / goals.dailyWordTarget) * 100, 100);

  const handleSaveGoals = () => {
    onUpdateGoals(editedGoals);
    setIsEditing(false);
  };

  const toggleWritingDay = (day: number) => {
    const currentDays = editedGoals.writingDays || [];
    const newDays = currentDays.includes(day)
      ? currentDays.filter(d => d !== day)
      : [...currentDays, day].sort((a, b) => a - b);
    const newGoals = { ...editedGoals, writingDays: newDays };
    setEditedGoals(newGoals);
    onUpdateGoals(newGoals); // Save immediately
  };

  return (
    <div className="w-72 bg-white border-l border-slate-200 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Target size={16} className="text-slate-500" />
          <span className="text-sm font-medium text-slate-700">Goals</span>
        </div>
        <button 
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('goal')}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'goal'
              ? 'text-teal-600 border-b-2 border-teal-500'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Book goal
        </button>
        <button
          onClick={() => setActiveTab('habit')}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'habit'
              ? 'text-teal-600 border-b-2 border-teal-500'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Writing habit
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'goal' ? (
          <div className="p-4">
            {/* Circular Progress */}
            <div className="text-center mb-6">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="8"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#14b8a6"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${bookProgress * 3.52} 352`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-slate-800">
                    {Math.round(bookProgress)}%
                  </span>
                  <span className="text-xs text-slate-500">completed</span>
                </div>
              </div>

              <div className="text-sm text-slate-600 mb-1">
                {totalWords.toLocaleString()} of {goals.manuscriptWordTarget.toLocaleString()} words
              </div>
              <div className="text-xs text-slate-500">
                {Math.max(0, goals.manuscriptWordTarget - totalWords).toLocaleString()} words remaining
              </div>
            </div>

            {/* Edit Button */}
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-teal-600 border border-teal-300 rounded-lg hover:bg-teal-50 transition-colors"
              >
                <Edit2 size={14} />
                Edit Book Goal
              </button>
            ) : (
              <div className="space-y-4 bg-slate-50 rounded-lg p-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                    Target Word Count
                  </label>
                  <input
                    type="number"
                    value={editedGoals.manuscriptWordTarget}
                    onChange={(e) => setEditedGoals({ 
                      ...editedGoals, 
                      manuscriptWordTarget: parseInt(e.target.value) || 0 
                    })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                    Deadline (optional)
                  </label>
                  <input
                    type="date"
                    value={editedGoals.deadline || ''}
                    onChange={(e) => setEditedGoals({ 
                      ...editedGoals, 
                      deadline: e.target.value || undefined
                    })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 px-3 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveGoals}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-white bg-teal-500 rounded-lg hover:bg-teal-600 transition-colors"
                  >
                    <Check size={14} />
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4">
            {/* Daily Progress */}
            <div className="text-center mb-6">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Flame size={20} className={dailyProgress >= 100 ? 'text-orange-500' : 'text-slate-300'} />
                <span className="text-lg font-semibold text-slate-800">
                  {todayWords.toLocaleString()} / {goals.dailyWordTarget.toLocaleString()}
                </span>
              </div>
              
              <div className="w-full bg-slate-200 rounded-full h-3 mb-2">
                <div 
                  className="bg-teal-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(dailyProgress, 100)}%` }}
                />
              </div>
              <div className="text-xs text-slate-500">
                {dailyProgress >= 100 ? 'Daily goal achieved! 🎉' : `${Math.round(dailyProgress)}% of daily goal`}
              </div>
            </div>

            {/* Writing Days */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
                Writing Days
              </label>
              <div className="flex gap-1">
                {DAYS.map((day, index) => (
                  <button
                    key={day}
                    onClick={() => toggleWritingDay(index)}
                    className={`flex-1 py-2 text-xs font-medium rounded transition-colors ${
                      editedGoals.writingDays?.includes(index)
                        ? 'bg-teal-500 text-white'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Daily Target */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
                Daily Word Target
              </label>
              <input
                type="number"
                value={editedGoals.dailyWordTarget}
                onChange={(e) => {
                  const newGoals = { ...editedGoals, dailyWordTarget: parseInt(e.target.value) || 0 };
                  setEditedGoals(newGoals);
                  onUpdateGoals(newGoals);
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>

            {/* Week Streak (placeholder) */}
            <div className="bg-slate-50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar size={16} className="text-slate-500" />
                <span className="text-sm font-medium text-slate-700">This Week</span>
              </div>
              <div className="flex gap-1">
                {DAYS.map((day, index) => (
                  <div
                    key={day}
                    className={`flex-1 aspect-square rounded flex items-center justify-center ${
                      index <= new Date().getDay()
                        ? 'bg-teal-100 text-teal-600'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    <span className="text-xs font-medium">{day[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Book Target Footer */}
      <div className="p-4 border-t border-slate-200">
        <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
          Book target words
        </div>
        <div className="text-lg font-semibold text-slate-800">
          {totalWords.toLocaleString()} of {goals.manuscriptWordTarget.toLocaleString()} words
        </div>
      </div>
    </div>
  );
}

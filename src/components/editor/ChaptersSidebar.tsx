'use client';

import { useState } from 'react';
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
import { GripVertical, Plus, Trash2, MoreVertical, FileText } from 'lucide-react';
import type { Chapter } from '@/domain/types';
import { countWordsInDoc } from '@/domain/wordcount';

interface ChaptersSidebarProps {
  chapters: Chapter[];
  currentChapterId: string | null;
  onSelectChapter: (id: string) => void;
  onCreateChapter: () => void;
  onDeleteChapter: (id: string) => void;
  onReorderChapters: (newOrder: string[]) => void;
}

function SortableChapterItem({
  chapter,
  isActive,
  onSelect,
  onDelete,
}: {
  chapter: Chapter;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const [showMenu, setShowMenu] = useState(false);
  const wordCount = countWordsInDoc(chapter.doc);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: chapter.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors ${
        isActive
          ? 'bg-accent-50 border border-accent-200'
          : 'hover:bg-canvas-100 border border-transparent'
      }`}
      onClick={onSelect}
    >
      {/* Drag Handle */}
      <button
        className="p-1 text-canvas-400 hover:text-ink-500 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={14} />
      </button>

      {/* Icon */}
      <FileText
        size={14}
        className={isActive ? 'text-accent-500' : 'text-canvas-400'}
      />

      {/* Title & Word Count */}
      <div className="flex-1 min-w-0">
        <div
          className={`text-sm font-medium truncate ${
            isActive ? 'text-accent-700' : 'text-ink-700'
          }`}
        >
          {chapter.title || 'Untitled'}
        </div>
        <div className="text-xs text-ink-400">{wordCount} words</div>
      </div>

      {/* Menu */}
      <div className="relative">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="p-1 text-canvas-400 hover:text-ink-500 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <MoreVertical size={14} />
        </button>

        {showMenu && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setShowMenu(false)}
            />
            <div className="absolute right-0 top-full mt-1 bg-white border border-canvas-200 rounded-lg shadow-lg z-20 py-1 min-w-[120px]">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                  setShowMenu(false);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function ChaptersSidebar({
  chapters,
  currentChapterId,
  onSelectChapter,
  onCreateChapter,
  onDeleteChapter,
  onReorderChapters,
}: ChaptersSidebarProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = chapters.findIndex((c) => c.id === active.id);
      const newIndex = chapters.findIndex((c) => c.id === over.id);
      const newOrder = arrayMove(
        chapters.map((c) => c.id),
        oldIndex,
        newIndex
      );
      onReorderChapters(newOrder);
    }
  };

  const totalWords = chapters.reduce(
    (sum, ch) => sum + countWordsInDoc(ch.doc),
    0
  );

  return (
    <div className="w-64 bg-white border-r border-canvas-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-canvas-200">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-ink-700">Chapters</h2>
          <span className="text-xs text-ink-400">{totalWords} words</span>
        </div>
      </div>

      {/* Chapter List */}
      <div className="flex-1 overflow-y-auto p-2">
        {chapters.length === 0 ? (
          <div className="text-center py-8 text-ink-400 text-sm">
            No chapters yet
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={chapters.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-1">
                {chapters.map((chapter) => (
                  <SortableChapterItem
                    key={chapter.id}
                    chapter={chapter}
                    isActive={chapter.id === currentChapterId}
                    onSelect={() => onSelectChapter(chapter.id)}
                    onDelete={() => onDeleteChapter(chapter.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Add Chapter Button */}
      <div className="p-3 border-t border-canvas-200">
        <button
          onClick={onCreateChapter}
          className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors text-sm font-medium"
        >
          <Plus size={16} />
          Add Chapter
        </button>
      </div>
    </div>
  );
}

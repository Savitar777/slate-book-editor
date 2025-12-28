'use client';

import { useState, memo } from 'react';
import { 
  GripVertical, 
  MoreHorizontal, 
  Edit2, 
  Trash2, 
  Link, 
  Copy,
  Users
} from 'lucide-react';
import type { SceneCard as SceneCardType, SceneStatus, EmotionalTone } from '@/domain/plotting-types';
import { STATUS_COLORS, EMOTIONAL_TONE_ICONS } from '@/domain/plotting-types';

interface SceneCardProps {
  scene: SceneCardType;
  plotlineColor?: string;
  isDragging?: boolean;
  onEdit: (scene: SceneCardType) => void;
  onDelete: (sceneId: string) => void;
  onDuplicate: (scene: SceneCardType) => void;
  onLinkToChapter: (sceneId: string) => void;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
}

export const SceneCard = memo(function SceneCard({
  scene,
  plotlineColor,
  isDragging,
  onEdit,
  onDelete,
  onDuplicate,
  onLinkToChapter,
  dragHandleProps,
}: SceneCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const statusColor = STATUS_COLORS[scene.status];
  const emotionalIcon = scene.emotionalTone ? EMOTIONAL_TONE_ICONS[scene.emotionalTone] : null;

  return (
    <div
      className={`bg-white rounded-lg border shadow-sm transition-all ${
        isDragging 
          ? 'shadow-lg ring-2 ring-teal-500 opacity-90' 
          : 'hover:shadow-md border-slate-200'
      }`}
      style={{
        borderLeftWidth: '4px',
        borderLeftColor: plotlineColor || scene.color || '#94a3b8',
      }}
    >
      {/* Header */}
      <div className="flex items-start gap-2 p-3 pb-2">
        <div
          {...dragHandleProps}
          className="cursor-grab active:cursor-grabbing p-1 -ml-1 text-slate-400 hover:text-slate-600"
        >
          <GripVertical size={16} />
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-slate-800 text-sm truncate">
            {scene.title}
          </h4>
          {scene.summary && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {scene.summary}
            </p>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded"
          >
            <MoreHorizontal size={16} />
          </button>

          {showMenu && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowMenu(false)} 
              />
              <div className="absolute right-0 top-full mt-1 z-20 bg-white rounded-lg shadow-lg border border-slate-200 py-1 min-w-[140px]">
                <button
                  onClick={() => { onEdit(scene); setShowMenu(false); }}
                  className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  onClick={() => { onDuplicate(scene); setShowMenu(false); }}
                  className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <Copy size={14} /> Duplicate
                </button>
                <button
                  onClick={() => { onLinkToChapter(scene.id); setShowMenu(false); }}
                  className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <Link size={14} /> Link to Chapter
                </button>
                <hr className="my-1 border-slate-100" />
                <button
                  onClick={() => { onDelete(scene.id); setShowMenu(false); }}
                  className="w-full px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-3 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Status Badge */}
          <span
            className="px-2 py-0.5 text-xs font-medium rounded-full"
            style={{
              backgroundColor: `${statusColor}20`,
              color: statusColor,
            }}
          >
            {scene.status}
          </span>

          {/* Emotional Tone */}
          {emotionalIcon && (
            <span className="text-sm" title={scene.emotionalTone}>
              {emotionalIcon}
            </span>
          )}

          {/* Conflict Level */}
          {scene.conflictLevel && (
            <div className="flex items-center gap-0.5" title={`Conflict: ${scene.conflictLevel}/5`}>
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full ${
                    i < scene.conflictLevel! ? 'bg-orange-400' : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-slate-400">
          {/* Characters count */}
          {scene.characters.length > 0 && (
            <span className="flex items-center gap-1 text-xs">
              <Users size={12} />
              {scene.characters.length}
            </span>
          )}

          {/* Word count target */}
          {scene.wordCountTarget && (
            <span className="text-xs">
              {scene.wordCountTarget.toLocaleString()}w
            </span>
          )}

          {/* Linked indicator */}
          {scene.chapterId && (
            <Link size={12} className="text-teal-500" />
          )}
        </div>
      </div>

      {/* Tags */}
      {scene.tags.length > 0 && (
        <div className="px-3 pb-2 flex flex-wrap gap-1">
          {scene.tags.slice(0, 3).map((tag, idx) => (
            <span
              key={idx}
              className="px-1.5 py-0.5 text-xs bg-slate-100 text-slate-500 rounded"
            >
              {tag}
            </span>
          ))}
          {scene.tags.length > 3 && (
            <span className="text-xs text-slate-400">
              +{scene.tags.length - 3}
            </span>
          )}
        </div>
      )}
    </div>
  );
});

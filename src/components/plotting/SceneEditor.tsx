'use client';

import { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Trash2,
  Users,
  Tag,
  FileText
} from 'lucide-react';
import type { 
  SceneCard, 
  SceneType, 
  SceneStatus, 
  EmotionalTone,
  Plotline 
} from '@/domain/plotting-types';
import { STATUS_COLORS, EMOTIONAL_TONE_ICONS } from '@/domain/plotting-types';

interface SceneEditorProps {
  scene: SceneCard | null;
  plotlines: Plotline[];
  isOpen: boolean;
  defaultAct?: number;
  onClose: () => void;
  onSave: (scene: SceneCard) => void;
  onDelete?: (sceneId: string) => void;
}

const SCENE_TYPES: { value: SceneType; label: string }[] = [
  { value: 'scene', label: 'Scene' },
  { value: 'sequel', label: 'Sequel' },
  { value: 'action', label: 'Action' },
  { value: 'dialogue', label: 'Dialogue' },
  { value: 'exposition', label: 'Exposition' },
  { value: 'flashback', label: 'Flashback' },
  { value: 'dream', label: 'Dream' },
  { value: 'montage', label: 'Montage' },
  { value: 'transition', label: 'Transition' },
];

const SCENE_STATUSES: { value: SceneStatus; label: string }[] = [
  { value: 'idea', label: 'Idea' },
  { value: 'outlined', label: 'Outlined' },
  { value: 'drafting', label: 'Drafting' },
  { value: 'revised', label: 'Revised' },
  { value: 'complete', label: 'Complete' },
];

const EMOTIONAL_TONES: { value: EmotionalTone; label: string; icon: string }[] = [
  { value: 'tense', label: 'Tense', icon: '😰' },
  { value: 'exciting', label: 'Exciting', icon: '🔥' },
  { value: 'romantic', label: 'Romantic', icon: '❤️' },
  { value: 'sad', label: 'Sad', icon: '😢' },
  { value: 'hopeful', label: 'Hopeful', icon: '🌟' },
  { value: 'mysterious', label: 'Mysterious', icon: '🔮' },
  { value: 'humorous', label: 'Humorous', icon: '😄' },
  { value: 'peaceful', label: 'Peaceful', icon: '☮️' },
  { value: 'fearful', label: 'Fearful', icon: '😱' },
  { value: 'angry', label: 'Angry', icon: '😠' },
  { value: 'neutral', label: 'Neutral', icon: '😐' },
];

export function SceneEditor({
  scene,
  plotlines,
  isOpen,
  defaultAct = 1,
  onClose,
  onSave,
  onDelete,
}: SceneEditorProps) {
  const [formData, setFormData] = useState<Partial<SceneCard>>({});
  const [tagInput, setTagInput] = useState('');
  const [characterInput, setCharacterInput] = useState('');

  useEffect(() => {
    if (scene) {
      setFormData({ ...scene });
    } else {
      setFormData({
        title: '',
        summary: '',
        content: '',
        type: 'scene',
        status: 'idea',
        tags: [],
        characters: [],
        locations: [],
        position: { act: defaultAct, sequence: 0 },
        notes: '',
      });
    }
  }, [scene, defaultAct]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!formData.title?.trim()) return;

    const now = new Date().toISOString();
    const savedScene: SceneCard = {
      id: scene?.id || `scene-${Date.now()}`,
      bookId: scene?.bookId || '',
      title: formData.title || '',
      summary: formData.summary || '',
      content: formData.content,
      type: formData.type || 'scene',
      status: formData.status || 'idea',
      plotlineId: formData.plotlineId,
      chapterId: formData.chapterId,
      color: formData.color,
      tags: formData.tags || [],
      characters: formData.characters || [],
      locations: formData.locations || [],
      position: formData.position || { act: 1, sequence: 0 },
      wordCountTarget: formData.wordCountTarget,
      emotionalTone: formData.emotionalTone,
      conflictLevel: formData.conflictLevel,
      notes: formData.notes || '',
      createdAt: scene?.createdAt || now,
      updatedAt: now,
    };

    onSave(savedScene);
    onClose();
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData({ ...formData, tags: [...(formData.tags || []), tagInput.trim()] });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({ ...formData, tags: formData.tags?.filter(t => t !== tag) });
  };

  const handleAddCharacter = () => {
    if (characterInput.trim() && !formData.characters?.includes(characterInput.trim())) {
      setFormData({ ...formData, characters: [...(formData.characters || []), characterInput.trim()] });
      setCharacterInput('');
    }
  };

  const handleRemoveCharacter = (char: string) => {
    setFormData({ ...formData, characters: formData.characters?.filter(c => c !== char) });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">
            {scene ? 'Edit Scene' : 'New Scene'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Scene Title *
            </label>
            <input
              type="text"
              value={formData.title || ''}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., The Hero's Awakening"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>

          {/* Summary */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Summary
            </label>
            <textarea
              value={formData.summary || ''}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              placeholder="Brief description of what happens..."
              rows={3}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>

          {/* Two columns */}
          <div className="grid grid-cols-2 gap-4">
            {/* Act */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Act
              </label>
              <select
                value={formData.position?.act || 1}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  position: { ...formData.position!, act: Number(e.target.value) } 
                })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value={1}>Act 1 - Setup</option>
                <option value={2}>Act 2 - Confrontation</option>
                <option value={3}>Act 3 - Resolution</option>
              </select>
            </div>

            {/* Plotline */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Plotline
              </label>
              <select
                value={formData.plotlineId || ''}
                onChange={(e) => setFormData({ ...formData, plotlineId: e.target.value || undefined })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="">No Plotline</option>
                {plotlines.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Type and Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Scene Type
              </label>
              <select
                value={formData.type || 'scene'}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as SceneType })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                {SCENE_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                value={formData.status || 'idea'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as SceneStatus })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              >
                {SCENE_STATUSES.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Emotional Tone */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Emotional Tone
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOTIONAL_TONES.map(tone => (
                <button
                  key={tone.value}
                  type="button"
                  onClick={() => setFormData({ 
                    ...formData, 
                    emotionalTone: formData.emotionalTone === tone.value ? undefined : tone.value 
                  })}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                    formData.emotionalTone === tone.value
                      ? 'border-teal-500 bg-teal-50 text-teal-700'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {tone.icon} {tone.label}
                </button>
              ))}
            </div>
          </div>

          {/* Conflict Level */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Conflict Level
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map(level => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData({ 
                    ...formData, 
                    conflictLevel: formData.conflictLevel === level ? undefined : level as 1|2|3|4|5
                  })}
                  className={`w-10 h-10 rounded-lg border-2 transition-colors ${
                    (formData.conflictLevel || 0) >= level
                      ? 'border-orange-400 bg-orange-100 text-orange-600'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {level}
                </button>
              ))}
              <span className="text-sm text-slate-500 ml-2">
                {formData.conflictLevel === 1 && 'Low tension'}
                {formData.conflictLevel === 2 && 'Building'}
                {formData.conflictLevel === 3 && 'Moderate'}
                {formData.conflictLevel === 4 && 'High stakes'}
                {formData.conflictLevel === 5 && 'Maximum tension'}
              </span>
            </div>
          </div>

          {/* Word Count Target */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Word Count Target
            </label>
            <input
              type="number"
              value={formData.wordCountTarget || ''}
              onChange={(e) => setFormData({ ...formData, wordCountTarget: Number(e.target.value) || undefined })}
              placeholder="e.g., 2000"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>

          {/* Characters */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Users size={14} className="inline mr-1" />
              Characters in Scene
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={characterInput}
                onChange={(e) => setCharacterInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCharacter())}
                placeholder="Add character..."
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
              <button
                type="button"
                onClick={handleAddCharacter}
                className="px-3 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200"
              >
                Add
              </button>
            </div>
            {formData.characters && formData.characters.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.characters.map(char => (
                  <span
                    key={char}
                    className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center gap-1"
                  >
                    {char}
                    <button
                      type="button"
                      onClick={() => handleRemoveCharacter(char)}
                      className="hover:text-blue-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <Tag size={14} className="inline mr-1" />
              Tags
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder="Add tag..."
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200"
              >
                Add
              </button>
            </div>
            {formData.tags && formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map(tag => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-slate-100 text-slate-600 rounded-full text-sm flex items-center gap-1"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-slate-800"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              <FileText size={14} className="inline mr-1" />
              Notes
            </label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional notes, research, ideas..."
              rows={3}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <div>
            {scene && onDelete && (
              <button
                onClick={() => { onDelete(scene.id); onClose(); }}
                className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <Trash2 size={16} />
                Delete
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!formData.title?.trim()}
              className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Save size={16} />
              Save Scene
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

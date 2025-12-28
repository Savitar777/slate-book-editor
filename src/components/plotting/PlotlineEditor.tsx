'use client';

import { useState, useEffect } from 'react';
import { X, Save, Trash2, Palette } from 'lucide-react';
import type { Plotline, PlotlineType } from '@/domain/plotting-types';
import { PLOTLINE_COLORS } from '@/domain/plotting-types';

interface PlotlineEditorProps {
  plotline: Plotline | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (plotline: Plotline) => void;
  onDelete?: (plotlineId: string) => void;
}

const PLOTLINE_TYPES: { value: PlotlineType; label: string; description: string }[] = [
  { value: 'main', label: 'Main Plot', description: 'The primary story arc' },
  { value: 'subplot', label: 'Subplot', description: 'A secondary storyline' },
  { value: 'character', label: 'Character Arc', description: 'Character development thread' },
  { value: 'romance', label: 'Romance', description: 'Romantic subplot' },
  { value: 'mystery', label: 'Mystery', description: 'Mystery or reveal thread' },
  { value: 'theme', label: 'Theme', description: 'Thematic throughline' },
  { value: 'custom', label: 'Custom', description: 'Custom plotline type' },
];

export function PlotlineEditor({
  plotline,
  isOpen,
  onClose,
  onSave,
  onDelete,
}: PlotlineEditorProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<PlotlineType>('subplot');
  const [color, setColor] = useState(PLOTLINE_COLORS[0]);

  useEffect(() => {
    if (plotline) {
      setName(plotline.name);
      setDescription(plotline.description);
      setType(plotline.type);
      setColor(plotline.color);
    } else {
      setName('');
      setDescription('');
      setType('subplot');
      setColor(PLOTLINE_COLORS[Math.floor(Math.random() * PLOTLINE_COLORS.length)]);
    }
  }, [plotline]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!name.trim()) return;

    const now = new Date().toISOString();
    const savedPlotline: Plotline = {
      id: plotline?.id || `plotline-${Date.now()}`,
      bookId: plotline?.bookId || '',
      name: name.trim(),
      description: description.trim(),
      color,
      type,
      order: plotline?.order || 0,
      createdAt: plotline?.createdAt || now,
      updatedAt: now,
    };

    onSave(savedPlotline);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">
            {plotline ? 'Edit Plotline' : 'New Plotline'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Plotline Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Main Quest, Romance Arc"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Plotline Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PlotlineType)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            >
              {PLOTLINE_TYPES.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">
              {PLOTLINE_TYPES.find(t => t.value === type)?.description}
            </p>
          </div>

          {/* Color */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              <Palette size={14} className="inline mr-1" />
              Color
            </label>
            <div className="flex flex-wrap gap-2">
              {PLOTLINE_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-transform ${
                    color === c ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this plotline..."
              rows={3}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-xl">
          <div>
            {plotline && onDelete && (
              <button
                onClick={() => { onDelete(plotline.id); onClose(); }}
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
              disabled={!name.trim()}
              className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Save size={16} />
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

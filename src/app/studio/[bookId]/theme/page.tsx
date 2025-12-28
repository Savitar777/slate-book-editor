'use client';

import { useState } from 'react';
import { useBookStore } from '@/store';
import { Check, Palette, Plus, Copy, Trash2, X } from 'lucide-react';
import { ConfirmModal } from '@/components/ConfirmModal';
import type { Theme } from '@/domain/types';

export default function ThemePage() {
  const { themes, currentTheme, selectTheme, updateTheme, duplicateTheme, deleteTheme, createTheme } = useBookStore();
  const [editingTheme, setEditingTheme] = useState<Theme | null>(null);
  const [showNewThemeModal, setShowNewThemeModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [newThemeName, setNewThemeName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; themeId: string | null; themeName: string }>({ isOpen: false, themeId: null, themeName: '' });

  const handleSelectTheme = async (themeId: string) => {
    await selectTheme(themeId);
  };

  const handleEditTheme = () => {
    if (currentTheme && !currentTheme.isBuiltIn) {
      setEditingTheme({ ...currentTheme });
    }
  };

  const handleDuplicateTheme = async () => {
    if (currentTheme && newThemeName.trim()) {
      setIsCreating(true);
      const newTheme = await duplicateTheme(currentTheme.id, newThemeName.trim());
      setNewThemeName('');
      setShowDuplicateModal(false);
      setIsCreating(false);
      // Start editing the new theme if it was created successfully
      if (newTheme) {
        setEditingTheme(newTheme);
      }
    }
  };

  const handleCreateTheme = async () => {
    if (newThemeName.trim()) {
      setIsCreating(true);
      const newTheme = await createTheme(newThemeName.trim());
      setNewThemeName('');
      setShowNewThemeModal(false);
      setIsCreating(false);
      // Start editing the new theme
      setEditingTheme(newTheme);
    }
  };

  const handleDeleteTheme = (themeId: string) => {
    const theme = themes.find(t => t.id === themeId);
    if (theme && !theme.isBuiltIn) {
      setDeleteConfirm({ isOpen: true, themeId, themeName: theme.name });
    }
  };

  const confirmDeleteTheme = async () => {
    if (deleteConfirm.themeId) {
      await deleteTheme(deleteConfirm.themeId);
    }
    setDeleteConfirm({ isOpen: false, themeId: null, themeName: '' });
  };

  const handleSaveTheme = async () => {
    if (editingTheme) {
      await updateTheme(editingTheme);
      setEditingTheme(null);
    }
  };

  const updateEditingTheme = (updates: Partial<Theme>) => {
    if (editingTheme) {
      setEditingTheme({ ...editingTheme, ...updates });
    }
  };

  const builtInThemes = themes.filter(t => t.isBuiltIn);
  const customThemes = themes.filter(t => !t.isBuiltIn);

  return (
    <div className="h-full overflow-auto bg-canvas-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold text-ink-800 mb-6">
          Style Your Book
        </h1>

        {/* Built-in Theme Presets */}
        <section className="mb-8">
          <h2 className="text-lg font-medium text-ink-700 mb-4">Built-in Themes</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {builtInThemes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => handleSelectTheme(theme.id)}
                className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                  currentTheme?.id === theme.id
                    ? 'border-accent-500 bg-accent-50'
                    : 'border-canvas-200 bg-white hover:border-canvas-300'
                }`}
              >
                {currentTheme?.id === theme.id && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-accent-500 rounded-full flex items-center justify-center">
                    <Check size={12} className="text-white" />
                  </div>
                )}
                <div
                  className="w-full h-12 mb-3 rounded bg-canvas-100 flex items-center justify-center"
                  style={{ fontFamily: theme.typography.bodyFont.family }}
                >
                  <span className="text-sm text-ink-600">Aa</span>
                </div>
                <div className="font-medium text-sm text-ink-700 truncate">
                  {theme.name}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Custom Themes */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-ink-700">Custom Themes</h2>
            <button
              onClick={() => setShowNewThemeModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
            >
              <Plus size={16} />
              New Theme
            </button>
          </div>
          {customThemes.length === 0 ? (
            <div className="bg-white rounded-xl border border-canvas-200 p-8 text-center">
              <Palette className="mx-auto text-canvas-400 mb-3" size={32} />
              <p className="text-ink-500 mb-4">No custom themes yet</p>
              <p className="text-sm text-ink-400">
                Create a new theme or duplicate a built-in theme to customize it.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {customThemes.map((theme) => (
                <div
                  key={theme.id}
                  className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                    currentTheme?.id === theme.id
                      ? 'border-accent-500 bg-accent-50'
                      : 'border-canvas-200 bg-white hover:border-canvas-300'
                  }`}
                >
                  <button
                    onClick={() => handleSelectTheme(theme.id)}
                    className="w-full text-left"
                  >
                    {currentTheme?.id === theme.id && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-accent-500 rounded-full flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                    <div
                      className="w-full h-12 mb-3 rounded bg-canvas-100 flex items-center justify-center"
                      style={{ fontFamily: theme.typography.bodyFont.family }}
                    >
                      <span className="text-sm text-ink-600">Aa</span>
                    </div>
                    <div className="font-medium text-sm text-ink-700 truncate">
                      {theme.name}
                    </div>
                  </button>
                  <button
                    onClick={() => handleDeleteTheme(theme.id)}
                    className="absolute top-2 left-2 p-1 text-canvas-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                    title="Delete theme"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Theme Editor */}
        {currentTheme && (
          <section className="bg-white rounded-xl border border-canvas-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Palette className="text-accent-500" size={20} />
                <h2 className="text-lg font-medium text-ink-700">
                  Customize: {currentTheme.name}
                </h2>
                {currentTheme.isBuiltIn && (
                  <span className="px-2 py-0.5 text-xs bg-canvas-100 text-canvas-500 rounded">Built-in</span>
                )}
              </div>
              {!editingTheme ? (
                <div className="flex gap-2">
                  {currentTheme.isBuiltIn ? (
                    <button
                      onClick={() => {
                        setNewThemeName(`${currentTheme.name} Copy`);
                        setShowDuplicateModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 text-sm bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
                    >
                      <Copy size={16} />
                      Duplicate to Edit
                    </button>
                  ) : (
                    <button
                      onClick={handleEditTheme}
                      className="px-4 py-2 text-sm bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
                    >
                      Edit Theme
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingTheme(null)}
                    className="px-4 py-2 text-sm text-ink-600 hover:bg-canvas-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveTheme}
                    className="px-4 py-2 text-sm bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Typography */}
              <div className="space-y-4">
                <h3 className="font-medium text-ink-700">Typography</h3>
                
                <div>
                  <label className="block text-sm text-ink-500 mb-1">
                    Body Font
                  </label>
                  <select
                    value={editingTheme?.typography.bodyFont.family || currentTheme.typography.bodyFont.family}
                    onChange={(e) =>
                      updateEditingTheme({
                        typography: {
                          ...editingTheme!.typography,
                          bodyFont: { family: e.target.value, source: 'google' },
                        },
                      })
                    }
                    disabled={!editingTheme}
                    className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-accent-500 focus:outline-none disabled:bg-canvas-50"
                  >
                    <option value="Merriweather">Merriweather</option>
                    <option value="Inter">Inter</option>
                    <option value="Crimson Text">Crimson Text</option>
                    <option value="Source Sans Pro">Source Sans Pro</option>
                    <option value="Courier Prime">Courier Prime</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Times New Roman">Times New Roman</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-ink-500 mb-1">
                    Font Size: {editingTheme?.typography.fontSizePx || currentTheme.typography.fontSizePx}px
                  </label>
                  <input
                    type="range"
                    min="12"
                    max="24"
                    value={editingTheme?.typography.fontSizePx || currentTheme.typography.fontSizePx}
                    onChange={(e) =>
                      updateEditingTheme({
                        typography: {
                          ...editingTheme!.typography,
                          fontSizePx: parseInt(e.target.value),
                        },
                      })
                    }
                    disabled={!editingTheme}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm text-ink-500 mb-1">
                    Line Height: {(editingTheme?.typography.lineHeight || currentTheme.typography.lineHeight).toFixed(1)}
                  </label>
                  <input
                    type="range"
                    min="1.2"
                    max="2.2"
                    step="0.1"
                    value={editingTheme?.typography.lineHeight || currentTheme.typography.lineHeight}
                    onChange={(e) =>
                      updateEditingTheme({
                        typography: {
                          ...editingTheme!.typography,
                          lineHeight: parseFloat(e.target.value),
                        },
                      })
                    }
                    disabled={!editingTheme}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Paragraphs */}
              <div className="space-y-4">
                <h3 className="font-medium text-ink-700">Paragraphs</h3>
                
                <div>
                  <label className="block text-sm text-ink-500 mb-2">Style</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        editingTheme &&
                        updateEditingTheme({
                          paragraph: { ...editingTheme.paragraph, mode: 'indent' },
                        })
                      }
                      disabled={!editingTheme}
                      className={`flex-1 px-3 py-2 text-sm rounded-lg border transition-colors ${
                        (editingTheme?.paragraph.mode || currentTheme.paragraph.mode) === 'indent'
                          ? 'border-accent-500 bg-accent-50 text-accent-700'
                          : 'border-canvas-300 hover:border-canvas-400'
                      } disabled:opacity-50`}
                    >
                      Indented
                    </button>
                    <button
                      onClick={() =>
                        editingTheme &&
                        updateEditingTheme({
                          paragraph: { ...editingTheme.paragraph, mode: 'spacing' },
                        })
                      }
                      disabled={!editingTheme}
                      className={`flex-1 px-3 py-2 text-sm rounded-lg border transition-colors ${
                        (editingTheme?.paragraph.mode || currentTheme.paragraph.mode) === 'spacing'
                          ? 'border-accent-500 bg-accent-50 text-accent-700'
                          : 'border-canvas-300 hover:border-canvas-400'
                      } disabled:opacity-50`}
                    >
                      Spaced
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-ink-500 mb-1">Scene Break Text</label>
                  <input
                    type="text"
                    value={editingTheme?.sceneBreak.text || currentTheme.sceneBreak.text}
                    onChange={(e) =>
                      updateEditingTheme({
                        sceneBreak: { ...editingTheme!.sceneBreak, text: e.target.value },
                      })
                    }
                    disabled={!editingTheme}
                    className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-accent-500 focus:outline-none disabled:bg-canvas-50 text-center"
                  />
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="mt-8 p-6 bg-canvas-50 rounded-lg border border-canvas-200">
              <h3 className="text-sm font-medium text-ink-500 mb-4">Preview</h3>
              <div
                className="bg-white p-6 rounded border border-canvas-200"
                style={{
                  fontFamily: (editingTheme || currentTheme).typography.bodyFont.family,
                  fontSize: `${(editingTheme || currentTheme).typography.fontSizePx}px`,
                  lineHeight: (editingTheme || currentTheme).typography.lineHeight,
                }}
              >
                <p
                  style={{
                    textIndent:
                      (editingTheme || currentTheme).paragraph.mode === 'indent'
                        ? `${(editingTheme || currentTheme).paragraph.indentEm}em`
                        : 0,
                    marginBottom:
                      (editingTheme || currentTheme).paragraph.mode === 'spacing'
                        ? `${(editingTheme || currentTheme).paragraph.spaceAfterEm}em`
                        : 0,
                  }}
                >
                  The morning sun cast long shadows across the cobblestone street. 
                  She pulled her coat tighter and quickened her pace.
                </p>
                <p
                  style={{
                    textIndent:
                      (editingTheme || currentTheme).paragraph.mode === 'indent'
                        ? `${(editingTheme || currentTheme).paragraph.indentEm}em`
                        : 0,
                    marginBottom:
                      (editingTheme || currentTheme).paragraph.mode === 'spacing'
                        ? `${(editingTheme || currentTheme).paragraph.spaceAfterEm}em`
                        : 0,
                  }}
                >
                  Something about the way the light fell reminded her of home.
                </p>
                <div
                  className="text-center my-4"
                  style={{
                    margin: `${(editingTheme || currentTheme).sceneBreak.spaceAboveEm}em 0`,
                  }}
                >
                  {(editingTheme || currentTheme).sceneBreak.text}
                </div>
                <p
                  style={{
                    textIndent:
                      (editingTheme || currentTheme).paragraph.mode === 'indent'
                        ? `${(editingTheme || currentTheme).paragraph.indentEm}em`
                        : 0,
                  }}
                >
                  Hours later, she found herself standing at the same crossroads.
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* New Theme Modal */}
      {showNewThemeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-canvas-200">
              <h2 className="text-lg font-semibold text-ink-800">Create New Theme</h2>
              <button
                onClick={() => {
                  setShowNewThemeModal(false);
                  setNewThemeName('');
                }}
                className="p-1 text-canvas-400 hover:text-canvas-600 hover:bg-canvas-100 rounded transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium text-ink-700 mb-2">
                Theme Name
              </label>
              <input
                type="text"
                value={newThemeName}
                onChange={(e) => setNewThemeName(e.target.value)}
                placeholder="My Custom Theme"
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-accent-500 focus:outline-none"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleCreateTheme()}
              />
              <p className="mt-2 text-sm text-ink-400">
                This will create a new theme based on the default settings.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-canvas-200">
              <button
                onClick={() => {
                  setShowNewThemeModal(false);
                  setNewThemeName('');
                }}
                className="px-4 py-2 text-sm text-ink-600 hover:bg-canvas-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTheme}
                disabled={!newThemeName.trim() || isCreating}
                className="px-4 py-2 text-sm bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors disabled:opacity-50"
              >
                {isCreating ? 'Creating...' : 'Create Theme'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Theme Modal */}
      {showDuplicateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-canvas-200">
              <h2 className="text-lg font-semibold text-ink-800">Duplicate Theme</h2>
              <button
                onClick={() => {
                  setShowDuplicateModal(false);
                  setNewThemeName('');
                }}
                className="p-1 text-canvas-400 hover:text-canvas-600 hover:bg-canvas-100 rounded transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-ink-500 mb-4">
                Create an editable copy of <strong>{currentTheme?.name}</strong>
              </p>
              <label className="block text-sm font-medium text-ink-700 mb-2">
                New Theme Name
              </label>
              <input
                type="text"
                value={newThemeName}
                onChange={(e) => setNewThemeName(e.target.value)}
                placeholder="My Custom Theme"
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-accent-500 focus:outline-none"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleDuplicateTheme()}
              />
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-canvas-200">
              <button
                onClick={() => {
                  setShowDuplicateModal(false);
                  setNewThemeName('');
                }}
                className="px-4 py-2 text-sm text-ink-600 hover:bg-canvas-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDuplicateTheme}
                disabled={!newThemeName.trim() || isCreating}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors disabled:opacity-50"
              >
                <Copy size={16} />
                {isCreating ? 'Duplicating...' : 'Duplicate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        title="Delete Theme"
        message={`Delete theme "${deleteConfirm.themeName}"? This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={confirmDeleteTheme}
        onCancel={() => setDeleteConfirm({ isOpen: false, themeId: null, themeName: '' })}
      />
    </div>
  );
}

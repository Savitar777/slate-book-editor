'use client';

import { useState, useEffect } from 'react';
import { 
  Printer, 
  BookOpen, 
  Hash, 
  Sparkles, 
  ChevronDown,
  ChevronUp,
  X,
  Check,
  Info
} from 'lucide-react';
import {
  PrintLayoutSettings,
  TRIM_SIZES,
  CHAPTER_ORNAMENTS,
  DEFAULT_PRINT_SETTINGS,
  getTrimSize,
  getOrnament,
  type TrimSize,
  type ChapterOrnament,
} from '@/domain/print-settings';

interface PrintLayoutSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: PrintLayoutSettings;
  onSave: (settings: PrintLayoutSettings) => void;
}

export function PrintLayoutSettingsModal({ 
  isOpen, 
  onClose, 
  settings, 
  onSave 
}: PrintLayoutSettingsModalProps) {
  const [localSettings, setLocalSettings] = useState<PrintLayoutSettings>(settings);
  const [activeTab, setActiveTab] = useState<'size' | 'numbering' | 'ornaments'>('size');
  const [expandedSection, setExpandedSection] = useState<string | null>('trimSize');

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  if (!isOpen) return null;

  const selectedTrimSize = getTrimSize(localSettings.trimSize);

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  const updateSettings = (updates: Partial<PrintLayoutSettings>) => {
    setLocalSettings(prev => ({ ...prev, ...updates }));
  };

  const updateMargins = (key: keyof PrintLayoutSettings['margins'], value: number) => {
    setLocalSettings(prev => ({
      ...prev,
      margins: { ...prev.margins, [key]: value }
    }));
  };

  const updatePageNumbering = (updates: Partial<PrintLayoutSettings['pageNumbering']>) => {
    setLocalSettings(prev => ({
      ...prev,
      pageNumbering: { ...prev.pageNumbering, ...updates }
    }));
  };

  const updateOrnaments = (updates: Partial<PrintLayoutSettings['ornaments']>) => {
    setLocalSettings(prev => ({
      ...prev,
      ornaments: { ...prev.ornaments, ...updates }
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <Printer className="text-teal-500" size={24} />
            <h2 className="text-lg font-semibold text-slate-800">Print Layout Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('size')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'size' 
                ? 'text-teal-600 border-b-2 border-teal-500 bg-teal-50/50' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BookOpen size={16} />
            Trim Size & Margins
          </button>
          <button
            onClick={() => setActiveTab('numbering')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'numbering' 
                ? 'text-teal-600 border-b-2 border-teal-500 bg-teal-50/50' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Hash size={16} />
            Page Numbering
          </button>
          <button
            onClick={() => setActiveTab('ornaments')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'ornaments' 
                ? 'text-teal-600 border-b-2 border-teal-500 bg-teal-50/50' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Sparkles size={16} />
            Ornaments
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Trim Size & Margins Tab */}
          {activeTab === 'size' && (
            <div className="space-y-6">
              {/* Trim Size Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">
                  Trim Size
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TRIM_SIZES.map((size) => (
                    <button
                      key={size.id}
                      onClick={() => updateSettings({ trimSize: size.id })}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        localSettings.trimSize === size.id
                          ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-medium text-sm text-slate-800">{size.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{size.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Size */}
              {localSettings.trimSize === 'custom' && (
                <div className="flex gap-4 p-4 bg-slate-50 rounded-lg">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Width (inches)
                    </label>
                    <input
                      type="number"
                      step="0.125"
                      min="3"
                      max="12"
                      value={localSettings.customWidth || 6}
                      onChange={(e) => updateSettings({ customWidth: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Height (inches)
                    </label>
                    <input
                      type="number"
                      step="0.125"
                      min="4"
                      max="14"
                      value={localSettings.customHeight || 9}
                      onChange={(e) => updateSettings({ customHeight: parseFloat(e.target.value) })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Margins */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-slate-700">
                    Margins (inches)
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={localSettings.mirrorMargins}
                      onChange={(e) => updateSettings({ mirrorMargins: e.target.checked })}
                      className="rounded border-slate-300 text-teal-500 focus:ring-teal-500"
                    />
                    Mirror margins (for binding)
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Top</label>
                    <input
                      type="number"
                      step="0.125"
                      min="0.25"
                      max="2"
                      value={localSettings.margins.top}
                      onChange={(e) => updateMargins('top', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Bottom</label>
                    <input
                      type="number"
                      step="0.125"
                      min="0.25"
                      max="2"
                      value={localSettings.margins.bottom}
                      onChange={(e) => updateMargins('bottom', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {localSettings.mirrorMargins ? 'Inner (Gutter)' : 'Left'}
                    </label>
                    <input
                      type="number"
                      step="0.125"
                      min="0.25"
                      max="2"
                      value={localSettings.margins.inner}
                      onChange={(e) => updateMargins('inner', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {localSettings.mirrorMargins ? 'Outer' : 'Right'}
                    </label>
                    <input
                      type="number"
                      step="0.125"
                      min="0.25"
                      max="2"
                      value={localSettings.margins.outer}
                      onChange={(e) => updateMargins('outer', parseFloat(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="p-4 bg-slate-100 rounded-lg">
                <div className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">
                  Page Preview
                </div>
                <div className="flex justify-center">
                  <div 
                    className="bg-white border border-slate-300 shadow-sm relative"
                    style={{
                      width: `${selectedTrimSize.width * 20}px`,
                      height: `${selectedTrimSize.height * 20}px`,
                    }}
                  >
                    <div 
                      className="absolute bg-slate-100 border border-dashed border-slate-300"
                      style={{
                        top: `${localSettings.margins.top * 20}px`,
                        bottom: `${localSettings.margins.bottom * 20}px`,
                        left: `${localSettings.margins.inner * 20}px`,
                        right: `${localSettings.margins.outer * 20}px`,
                      }}
                    >
                      <div className="absolute inset-2 space-y-1">
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="h-1 bg-slate-200 rounded-full" style={{ width: `${80 - i * 10}%` }} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-center text-xs text-slate-500 mt-2">
                  {selectedTrimSize.name} ({selectedTrimSize.width}&quot; × {selectedTrimSize.height}&quot;)
                </div>
              </div>
            </div>
          )}

          {/* Page Numbering Tab */}
          {activeTab === 'numbering' && (
            <div className="space-y-6">
              {/* Enable/Disable */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <div className="font-medium text-slate-800">Page Numbers</div>
                  <div className="text-sm text-slate-500">Display page numbers on printed pages</div>
                </div>
                <button
                  onClick={() => updatePageNumbering({ enabled: !localSettings.pageNumbering.enabled })}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    localSettings.pageNumbering.enabled ? 'bg-teal-500' : 'bg-slate-300'
                  }`}
                >
                  <span 
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      localSettings.pageNumbering.enabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {localSettings.pageNumbering.enabled && (
                <>
                  {/* Position */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Position</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => updatePageNumbering({ position: 'top' })}
                        className={`flex-1 px-4 py-2 rounded-lg border text-sm transition-all ${
                          localSettings.pageNumbering.position === 'top'
                            ? 'border-teal-500 bg-teal-50 text-teal-700'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        Header
                      </button>
                      <button
                        onClick={() => updatePageNumbering({ position: 'bottom' })}
                        className={`flex-1 px-4 py-2 rounded-lg border text-sm transition-all ${
                          localSettings.pageNumbering.position === 'bottom'
                            ? 'border-teal-500 bg-teal-50 text-teal-700'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        Footer
                      </button>
                    </div>
                  </div>

                  {/* Alignment */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Alignment</label>
                    <div className="grid grid-cols-5 gap-2">
                      {[
                        { value: 'left', label: 'Left' },
                        { value: 'center', label: 'Center' },
                        { value: 'right', label: 'Right' },
                        { value: 'outside', label: 'Outside' },
                        { value: 'inside', label: 'Inside' },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => updatePageNumbering({ alignment: opt.value as any })}
                          className={`px-3 py-2 rounded-lg border text-sm transition-all ${
                            localSettings.pageNumbering.alignment === opt.value
                              ? 'border-teal-500 bg-teal-50 text-teal-700'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      <Info size={12} className="inline mr-1" />
                      &quot;Outside&quot; places numbers on the outer edge of each page, &quot;Inside&quot; near the binding.
                    </p>
                  </div>

                  {/* Format */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Number Format</label>
                    <div className="flex gap-2">
                      {[
                        { value: 'numeric', label: '1, 2, 3...' },
                        { value: 'roman', label: 'I, II, III...' },
                        { value: 'roman-lower', label: 'i, ii, iii...' },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => updatePageNumbering({ format: opt.value as any })}
                          className={`flex-1 px-4 py-2 rounded-lg border text-sm transition-all ${
                            localSettings.pageNumbering.format === opt.value
                              ? 'border-teal-500 bg-teal-50 text-teal-700'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Options */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="showOnFirst"
                        checked={!localSettings.pageNumbering.showOnFirstPage}
                        onChange={(e) => updatePageNumbering({ showOnFirstPage: !e.target.checked })}
                        className="rounded border-slate-300 text-teal-500 focus:ring-teal-500"
                      />
                      <label htmlFor="showOnFirst" className="text-sm text-slate-700">
                        Hide page number on first page of each chapter
                      </label>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="text-sm text-slate-700">Start numbering at page:</label>
                      <input
                        type="number"
                        min="1"
                        value={localSettings.pageNumbering.startPage}
                        onChange={(e) => updatePageNumbering({ startPage: parseInt(e.target.value) || 1 })}
                        className="w-20 px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>

                  {/* Prefix/Suffix */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Prefix</label>
                      <input
                        type="text"
                        value={localSettings.pageNumbering.prefix || ''}
                        onChange={(e) => updatePageNumbering({ prefix: e.target.value })}
                        placeholder="e.g., Page "
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">Suffix</label>
                      <input
                        type="text"
                        value={localSettings.pageNumbering.suffix || ''}
                        onChange={(e) => updatePageNumbering({ suffix: e.target.value })}
                        placeholder="e.g.,  of 100"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Ornaments Tab */}
          {activeTab === 'ornaments' && (
            <div className="space-y-6">
              {/* Enable/Disable */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div>
                  <div className="font-medium text-slate-800">Ornaments</div>
                  <div className="text-sm text-slate-500">Decorative elements for chapters and scenes</div>
                </div>
                <button
                  onClick={() => updateOrnaments({ enabled: !localSettings.ornaments.enabled })}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    localSettings.ornaments.enabled ? 'bg-teal-500' : 'bg-slate-300'
                  }`}
                >
                  <span 
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      localSettings.ornaments.enabled ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {localSettings.ornaments.enabled && (
                <>
                  {/* Chapter Start Ornament */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">
                      Chapter Opening Ornament
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {CHAPTER_ORNAMENTS.map((ornament) => (
                        <button
                          key={ornament.id}
                          onClick={() => updateOrnaments({ chapterStart: ornament.id })}
                          className={`p-3 rounded-lg border text-center transition-all ${
                            localSettings.ornaments.chapterStart === ornament.id
                              ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="text-2xl mb-1">{ornament.symbol || '—'}</div>
                          <div className="text-xs text-slate-500 truncate">{ornament.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Scene Break */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">
                      Scene Break Ornament
                    </label>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={localSettings.ornaments.useCustomSceneBreak}
                          onChange={(e) => updateOrnaments({ useCustomSceneBreak: e.target.checked })}
                          className="rounded border-slate-300 text-teal-500 focus:ring-teal-500"
                        />
                        <span className="text-sm text-slate-700">Use custom text for scene breaks</span>
                      </label>
                      
                      {localSettings.ornaments.useCustomSceneBreak ? (
                        <input
                          type="text"
                          value={localSettings.ornaments.customSceneBreakText}
                          onChange={(e) => updateOrnaments({ customSceneBreakText: e.target.value })}
                          placeholder="e.g., * * * or ~~~"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      ) : (
                        <div className="grid grid-cols-5 gap-2">
                          {CHAPTER_ORNAMENTS.filter(o => 
                            ['asterisks', 'dots', 'em-dash', 'diamond', 'hedera', 'flourish1', 'none'].includes(o.id)
                          ).map((ornament) => (
                            <button
                              key={ornament.id}
                              onClick={() => updateOrnaments({ sceneBreak: ornament.id })}
                              className={`p-3 rounded-lg border text-center transition-all ${
                                localSettings.ornaments.sceneBreak === ornament.id
                                  ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500'
                                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              <div className="text-lg mb-1">{ornament.symbol || '—'}</div>
                              <div className="text-xs text-slate-500 truncate">{ornament.name}</div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Preview */}
                  <div className="p-4 bg-slate-100 rounded-lg">
                    <div className="text-xs font-medium text-slate-500 mb-3 uppercase tracking-wide">
                      Preview
                    </div>
                    <div className="bg-white p-6 rounded border border-slate-200 text-center space-y-4">
                      <div className="text-2xl text-slate-400">
                        {getOrnament(localSettings.ornaments.chapterStart)?.symbol}
                      </div>
                      <div className="text-xl font-serif text-slate-800">Chapter One</div>
                      <div className="text-sm text-slate-600 max-w-xs mx-auto">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit...
                      </div>
                      <div className="text-lg text-slate-400 py-2">
                        {localSettings.ornaments.useCustomSceneBreak 
                          ? localSettings.ornaments.customSceneBreakText
                          : getOrnament(localSettings.ornaments.sceneBreak)?.symbol
                        }
                      </div>
                      <div className="text-sm text-slate-600 max-w-xs mx-auto">
                        Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua...
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <button
            onClick={() => setLocalSettings(DEFAULT_PRINT_SETTINGS)}
            className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 transition-colors"
          >
            Reset to Defaults
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors flex items-center gap-2"
            >
              <Check size={16} />
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

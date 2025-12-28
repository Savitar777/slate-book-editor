'use client';

import { useState, useEffect, useCallback } from 'react';
import { BUILT_IN_TEMPLATES } from '@/domain/built-in-templates';
import * as persistence from '@/persistence';
import type { ChapterTemplate, TemplateCategory, TemplateFormat, StoryCharacter, StoryLocation } from '@/domain/types';
import {
  FileText,
  MessageSquare,
  Zap,
  BookOpen,
  Flag,
  Image,
  X,
  Search,
  Plus,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const CATEGORY_INFO: Record<TemplateCategory, { label: string; icon: typeof FileText; color: string }> = {
  chapter: { label: 'Chapter', icon: BookOpen, color: 'bg-blue-100 text-blue-600' },
  scene: { label: 'Scene', icon: FileText, color: 'bg-purple-100 text-purple-600' },
  opening: { label: 'Opening', icon: Flag, color: 'bg-green-100 text-green-600' },
  ending: { label: 'Ending', icon: Flag, color: 'bg-red-100 text-red-600' },
  dialogue: { label: 'Dialogue', icon: MessageSquare, color: 'bg-amber-100 text-amber-600' },
  action: { label: 'Action', icon: Zap, color: 'bg-orange-100 text-orange-600' },
  description: { label: 'Description', icon: Image, color: 'bg-teal-100 text-teal-600' },
};

const FORMAT_INFO: Record<TemplateFormat, { label: string; color: string }> = {
  'fiction': { label: 'Fiction', color: 'bg-indigo-500' },
  'non-fiction': { label: 'Non-Fiction', color: 'bg-emerald-500' },
  'screenplay': { label: 'Screenplay', color: 'bg-amber-500' },
  'general': { label: 'General', color: 'bg-slate-500' },
};

interface TemplatePickerProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (content: string) => void;
  bookId: string;
}

export function TemplatePicker({ isOpen, onClose, onInsert, bookId }: TemplatePickerProps) {
  const [templates, setTemplates] = useState<ChapterTemplate[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | 'all'>('all');
  const [selectedFormat, setSelectedFormat] = useState<TemplateFormat | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<ChapterTemplate | null>(null);
  const [characters, setCharacters] = useState<StoryCharacter[]>([]);
  const [locations, setLocations] = useState<StoryLocation[]>([]);
  
  // Placeholder values for template
  const [placeholders, setPlaceholders] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    // Load custom templates and combine with built-in
    const customTemplates = await persistence.getAllTemplates();
    setTemplates([...BUILT_IN_TEMPLATES, ...customTemplates.filter(t => !t.isBuiltIn)]);
    
    // Load characters and locations for placeholders
    const [chars, locs] = await Promise.all([
      persistence.getCharactersByBook(bookId),
      persistence.getLocationsByBook(bookId),
    ]);
    setCharacters(chars);
    setLocations(locs);
  }, [bookId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Extract placeholders from template content
  const extractPlaceholders = (content: string): string[] => {
    const regex = /\{\{([A-Z_0-9]+)\}\}/g;
    const matches = new Set<string>();
    let match;
    while ((match = regex.exec(content)) !== null) {
      matches.add(match[1]);
    }
    return Array.from(matches);
  };

  // Replace placeholders in content
  const applyPlaceholders = (content: string): string => {
    let result = content;
    Object.entries(placeholders).forEach(([key, value]) => {
      result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value || `[${key}]`);
    });
    // Replace any remaining placeholders with bracketed versions
    result = result.replace(/\{\{([A-Z_0-9]+)\}\}/g, '[$1]');
    return result;
  };

  // Filter templates
  const filteredTemplates = templates.filter(t => {
    if (selectedFormat !== 'all' && t.format !== selectedFormat) return false;
    if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }
    return true;
  });

  // Handle template selection
  const handleSelectTemplate = (template: ChapterTemplate) => {
    setSelectedTemplate(template);
    // Initialize placeholders
    const keys = extractPlaceholders(template.content);
    const initialPlaceholders: Record<string, string> = {};
    keys.forEach(key => {
      initialPlaceholders[key] = '';
    });
    setPlaceholders(initialPlaceholders);
  };

  // Handle insert
  const handleInsert = () => {
    if (selectedTemplate) {
      const content = applyPlaceholders(selectedTemplate.content);
      onInsert(content);
      onClose();
      setSelectedTemplate(null);
      setPlaceholders({});
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-canvas-200">
          <div className="flex items-center gap-2">
            <Sparkles className="text-teal-500" size={20} />
            <h2 className="text-lg font-semibold text-ink-800">Insert Template</h2>
          </div>
          <button onClick={onClose} className="p-1 text-canvas-400 hover:text-ink-600">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left: Template List */}
          <div className="w-1/2 border-r border-canvas-200 flex flex-col">
            {/* Search and Filter */}
            <div className="p-4 border-b border-canvas-200 space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-canvas-400" size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates..."
                  className="w-full pl-9 pr-4 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none text-sm"
                />
              </div>
              
              <div className="space-y-2">
                {/* Format Filter */}
                <div>
                  <div className="text-xs font-medium text-ink-500 mb-1">Format</div>
                  <div className="flex flex-wrap gap-1">
                    <button
                      onClick={() => setSelectedFormat('all')}
                      className={`px-2 py-1 text-xs rounded-full transition-colors ${
                        selectedFormat === 'all'
                          ? 'bg-teal-500 text-white'
                          : 'bg-canvas-100 text-ink-600 hover:bg-canvas-200'
                      }`}
                    >
                      All
                    </button>
                    {(Object.keys(FORMAT_INFO) as TemplateFormat[]).map(fmt => {
                      const info = FORMAT_INFO[fmt];
                      return (
                        <button
                          key={fmt}
                          onClick={() => setSelectedFormat(fmt)}
                          className={`px-2 py-1 text-xs rounded-full transition-colors ${
                            selectedFormat === fmt
                              ? `${info.color} text-white`
                              : 'bg-canvas-100 text-ink-600 hover:bg-canvas-200'
                          }`}
                        >
                          {info.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                
                {/* Category Filter */}
                <div>
                  <div className="text-xs font-medium text-ink-500 mb-1">Type</div>
                  <div className="flex flex-wrap gap-1">
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className={`px-2 py-1 text-xs rounded-full transition-colors ${
                        selectedCategory === 'all'
                          ? 'bg-teal-500 text-white'
                          : 'bg-canvas-100 text-ink-600 hover:bg-canvas-200'
                      }`}
                    >
                      All
                    </button>
                    {(Object.keys(CATEGORY_INFO) as TemplateCategory[]).map(cat => {
                      const info = CATEGORY_INFO[cat];
                      return (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-2 py-1 text-xs rounded-full transition-colors ${
                            selectedCategory === cat
                              ? 'bg-teal-500 text-white'
                              : 'bg-canvas-100 text-ink-600 hover:bg-canvas-200'
                          }`}
                        >
                          {info.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Template List */}
            <div className="flex-1 overflow-auto p-2">
              {filteredTemplates.length === 0 ? (
                <div className="text-center py-8 text-ink-400">
                  <FileText className="mx-auto mb-2" size={32} />
                  <p>No templates found</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredTemplates.map(template => {
                    const catInfo = CATEGORY_INFO[template.category];
                    const CatIcon = catInfo.icon;
                    return (
                      <button
                        key={template.id}
                        onClick={() => handleSelectTemplate(template)}
                        className={`w-full text-left p-3 rounded-lg transition-colors ${
                          selectedTemplate?.id === template.id
                            ? 'bg-teal-50 border border-teal-200'
                            : 'hover:bg-canvas-50 border border-transparent'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-1.5 rounded ${catInfo.color}`}>
                            <CatIcon size={14} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-ink-800 text-sm">{template.name}</span>
                              <span className={`px-1.5 py-0.5 text-[10px] rounded-full text-white ${FORMAT_INFO[template.format].color}`}>
                                {FORMAT_INFO[template.format].label}
                              </span>
                            </div>
                            <div className="text-xs text-ink-500 truncate">{template.description}</div>
                            <div className="flex gap-1 mt-1">
                              {template.tags.slice(0, 3).map(tag => (
                                <span key={tag} className="px-1.5 py-0.5 text-xs bg-canvas-100 text-ink-500 rounded">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                          <ChevronRight className="text-canvas-300 flex-shrink-0" size={16} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Preview & Placeholders */}
          <div className="w-1/2 flex flex-col">
            {selectedTemplate ? (
              <>
                {/* Placeholders */}
                {Object.keys(placeholders).length > 0 && (
                  <div className="p-4 border-b border-canvas-200 space-y-3">
                    <h3 className="text-sm font-medium text-ink-700">Fill in placeholders:</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.keys(placeholders).map(key => (
                        <div key={key}>
                          <label className="text-xs text-ink-500 mb-1 block">{key.replace(/_/g, ' ')}</label>
                          {key.includes('CHARACTER') ? (
                            <select
                              value={placeholders[key]}
                              onChange={(e) => setPlaceholders(prev => ({ ...prev, [key]: e.target.value }))}
                              className="w-full px-2 py-1.5 text-sm border border-canvas-300 rounded focus:border-teal-500 focus:outline-none"
                            >
                              <option value="">Select...</option>
                              {characters.map(c => (
                                <option key={c.id} value={c.name}>{c.name}</option>
                              ))}
                              <option value="[Character]">[Custom]</option>
                            </select>
                          ) : key.includes('LOCATION') ? (
                            <select
                              value={placeholders[key]}
                              onChange={(e) => setPlaceholders(prev => ({ ...prev, [key]: e.target.value }))}
                              className="w-full px-2 py-1.5 text-sm border border-canvas-300 rounded focus:border-teal-500 focus:outline-none"
                            >
                              <option value="">Select...</option>
                              {locations.map(l => (
                                <option key={l.id} value={l.name}>{l.name}</option>
                              ))}
                              <option value="[Location]">[Custom]</option>
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={placeholders[key]}
                              onChange={(e) => setPlaceholders(prev => ({ ...prev, [key]: e.target.value }))}
                              placeholder={key.replace(/_/g, ' ')}
                              className="w-full px-2 py-1.5 text-sm border border-canvas-300 rounded focus:border-teal-500 focus:outline-none"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Preview */}
                <div className="flex-1 overflow-auto p-4">
                  <h3 className="text-sm font-medium text-ink-700 mb-2">Preview:</h3>
                  <div className="bg-canvas-50 rounded-lg p-4 text-sm text-ink-700 whitespace-pre-wrap font-mono">
                    {applyPlaceholders(selectedTemplate.content)}
                  </div>
                </div>

                {/* Insert Button */}
                <div className="p-4 border-t border-canvas-200">
                  <button
                    onClick={handleInsert}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
                  >
                    <Plus size={16} />
                    Insert Template
                  </button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-ink-400">
                <div className="text-center">
                  <FileText className="mx-auto mb-2" size={48} />
                  <p>Select a template to preview</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

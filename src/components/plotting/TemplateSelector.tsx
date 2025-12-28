'use client';

import { useState } from 'react';
import { 
  X, 
  Search, 
  BookOpen, 
  Sparkles,
  Film,
  Heart,
  Skull,
  Sword,
  User,
  Zap,
  ChevronRight,
  Check
} from 'lucide-react';
import type { PlotTemplate, SceneTemplate } from '@/domain/plotting-types';
import { PLOT_TEMPLATES } from '@/domain/plot-templates';
import { EXTENDED_PLOT_TEMPLATES } from '@/domain/plot-templates-extended';
import { SCENE_TEMPLATES } from '@/domain/scene-templates';

interface TemplateSelectorProps {
  type: 'plot' | 'scene';
  isOpen: boolean;
  onClose: () => void;
  onSelect: (template: PlotTemplate | SceneTemplate) => void;
}

const ALL_PLOT_TEMPLATES = [...PLOT_TEMPLATES, ...EXTENDED_PLOT_TEMPLATES];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  classic: <BookOpen size={16} />,
  genre: <Sparkles size={16} />,
  character: <User size={16} />,
  experimental: <Zap size={16} />,
  screenplay: <Film size={16} />,
  'short-form': <BookOpen size={16} />,
  opening: <Sparkles size={16} />,
  conflict: <Sword size={16} />,
  revelation: <Zap size={16} />,
  action: <Sword size={16} />,
  dialogue: <BookOpen size={16} />,
  romance: <Heart size={16} />,
  climax: <Skull size={16} />,
  resolution: <Check size={16} />,
  transition: <ChevronRight size={16} />,
};

export function TemplateSelector({
  type,
  isOpen,
  onClose,
  onSelect,
}: TemplateSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<PlotTemplate | SceneTemplate | null>(null);

  if (!isOpen) return null;

  const templates = type === 'plot' ? ALL_PLOT_TEMPLATES : SCENE_TEMPLATES;
  
  // Get unique categories
  const categories = [...new Set(templates.map(t => t.category))];

  // Filter templates
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = searchQuery === '' || 
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === null || template.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleSelect = () => {
    if (selectedTemplate) {
      onSelect(selectedTemplate);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              {type === 'plot' ? 'Plot Structure Templates' : 'Scene Templates'}
            </h2>
            <p className="text-sm text-slate-500">
              {type === 'plot' 
                ? `${ALL_PLOT_TEMPLATES.length} structures to guide your story`
                : `${SCENE_TEMPLATES.length} scene blueprints to inspire your writing`
              }
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search & Filter */}
        <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                selectedCategory === null 
                  ? 'bg-teal-100 text-teal-700' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center gap-1 ${
                  selectedCategory === cat 
                    ? 'bg-teal-100 text-teal-700' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {CATEGORY_ICONS[cat]}
                <span className="capitalize">{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Template List */}
          <div className="w-1/2 border-r border-slate-100 overflow-y-auto p-4">
            <div className="space-y-2">
              {filteredTemplates.map(template => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template)}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    selectedTemplate?.id === template.id
                      ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-slate-800">{template.name}</h3>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                        {template.description}
                      </p>
                    </div>
                    {selectedTemplate?.id === template.id && (
                      <Check className="text-teal-500 flex-shrink-0 ml-2" size={20} />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="px-2 py-0.5 text-xs bg-slate-100 text-slate-600 rounded capitalize">
                      {template.category}
                    </span>
                    {type === 'plot' && (
                      <span className="text-xs text-slate-400">
                        {(template as PlotTemplate).beats?.length || 0} beats
                      </span>
                    )}
                    {type === 'scene' && (
                      <span className="text-xs text-slate-400">
                        ~{(template as SceneTemplate).wordCountEstimate?.toLocaleString() || 0} words
                      </span>
                    )}
                  </div>
                </button>
              ))}

              {filteredTemplates.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  No templates match your search
                </div>
              )}
            </div>
          </div>

          {/* Template Preview */}
          <div className="w-1/2 overflow-y-auto p-6 bg-slate-50">
            {selectedTemplate ? (
              <div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">
                  {selectedTemplate.name}
                </h3>
                <p className="text-slate-600 mb-4">{selectedTemplate.description}</p>
                
                {'origin' in selectedTemplate && (
                  <p className="text-sm text-slate-500 mb-4">
                    <strong>Origin:</strong> {selectedTemplate.origin}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 mb-6">
                  {selectedTemplate.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 text-xs bg-white border border-slate-200 text-slate-600 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Plot Template Beats */}
                {type === 'plot' && 'beats' in selectedTemplate && (
                  <div>
                    <h4 className="font-medium text-slate-700 mb-3">Story Beats</h4>
                    <div className="space-y-3">
                      {(selectedTemplate as PlotTemplate).beats.map((beat, idx) => (
                        <div
                          key={beat.id}
                          className="bg-white rounded-lg border border-slate-200 p-3"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-teal-100 text-teal-700 text-xs font-medium flex items-center justify-center">
                                {idx + 1}
                              </span>
                              <span className="font-medium text-slate-700">{beat.name}</span>
                            </div>
                            <span className="text-xs text-slate-400">
                              ~{beat.targetPercentage}%
                            </span>
                          </div>
                          <p className="text-sm text-slate-500 ml-8">
                            {beat.description}
                          </p>
                          {beat.tips && beat.tips.length > 0 && (
                            <div className="ml-8 mt-2">
                              <p className="text-xs text-teal-600">
                                💡 {beat.tips[0]}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Scene Template Structure */}
                {type === 'scene' && 'structure' in selectedTemplate && (
                  <div>
                    <h4 className="font-medium text-slate-700 mb-3">Scene Structure</h4>
                    <div className="space-y-3">
                      {(selectedTemplate as SceneTemplate).structure.map((section, idx) => (
                        <div
                          key={idx}
                          className="bg-white rounded-lg border border-slate-200 p-3"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-slate-700">{section.name}</span>
                            <span className="text-xs text-slate-400">
                              ~{section.wordCountTarget} words
                            </span>
                          </div>
                          <p className="text-sm text-slate-500">{section.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                <div className="text-center">
                  <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Select a template to preview</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50">
          <p className="text-sm text-slate-500">
            {type === 'plot' 
              ? 'Applying a template will create story beats to guide your narrative'
              : 'Scene templates provide a structure for writing individual scenes'
            }
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSelect}
              disabled={!selectedTemplate}
              className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Check size={16} />
              Apply Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

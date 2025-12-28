'use client';

import { useState } from 'react';
import { Check, Copyright } from 'lucide-react';
import { COPYRIGHT_TEMPLATES, type CopyrightTemplate } from '@/domain/templates';

interface CopyrightEditorProps {
  selectedTemplateId: string;
  bookTitle: string;
  author: string;
  year: string;
  isbn?: string;
  publisher?: string;
  onSelectTemplate: (templateId: string) => void;
  onUpdateContent: (content: { isbn?: string; publisher?: string; year?: string }) => void;
}

export function CopyrightEditor({
  selectedTemplateId,
  bookTitle,
  author,
  year,
  isbn,
  publisher,
  onSelectTemplate,
  onUpdateContent,
}: CopyrightEditorProps) {
  const selectedTemplate = COPYRIGHT_TEMPLATES.find(t => t.id === selectedTemplateId) || COPYRIGHT_TEMPLATES[0];

  // Generate preview text
  const generatePreview = () => {
    let text = selectedTemplate.format;
    text = text.replace(/\{\{title\}\}/g, bookTitle);
    text = text.replace(/\{\{author\}\}/g, author || 'Author Name');
    text = text.replace(/\{\{year\}\}/g, year || new Date().getFullYear().toString());
    text = text.replace(/\{\{isbn\}\}/g, isbn ? `ISBN: ${isbn}` : '');
    text = text.replace(/\{\{publisher\}\}/g, publisher || '');
    return text;
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Copyright size={20} className="text-teal-500" />
        Copyright Page Template
      </h3>

      {/* Template Selection */}
      <div className="space-y-2 mb-6">
        {COPYRIGHT_TEMPLATES.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelectTemplate(template.id)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 text-left transition-all ${
              selectedTemplateId === template.id
                ? 'border-teal-500 bg-teal-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              selectedTemplateId === template.id 
                ? 'border-teal-500 bg-teal-500' 
                : 'border-slate-300'
            }`}>
              {selectedTemplateId === template.id && (
                <Check size={12} className="text-white" />
              )}
            </div>
            <div>
              <div className="font-medium text-sm text-slate-700">{template.name}</div>
              <div className="text-xs text-slate-500">
                {template.includeIsbn && 'ISBN • '}
                {template.includePublisher && 'Publisher • '}
                {template.includeRightsStatement && 'Rights Statement'}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Content Fields */}
      <div className="bg-slate-50 rounded-lg p-4 mb-4">
        <h4 className="text-sm font-medium text-slate-700 mb-3">Copyright Details</h4>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Year</label>
            <input
              type="text"
              value={year}
              onChange={(e) => onUpdateContent({ year: e.target.value })}
              placeholder={new Date().getFullYear().toString()}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>

          {selectedTemplate.includeIsbn && (
            <div>
              <label className="block text-xs text-slate-500 mb-1">ISBN</label>
              <input
                type="text"
                value={isbn || ''}
                onChange={(e) => onUpdateContent({ isbn: e.target.value })}
                placeholder="978-0-00-000000-0"
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          )}

          {selectedTemplate.includePublisher && (
            <div className="col-span-2">
              <label className="block text-xs text-slate-500 mb-1">Publisher</label>
              <input
                type="text"
                value={publisher || ''}
                onChange={(e) => onUpdateContent({ publisher: e.target.value })}
                placeholder="Publisher Name"
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* Preview */}
      <div>
        <h4 className="text-sm font-medium text-slate-700 mb-2">Preview</h4>
        <div className="bg-white border border-slate-200 rounded-lg p-6 min-h-[200px]">
          <pre className="whitespace-pre-wrap text-sm text-slate-700 font-serif leading-relaxed">
            {generatePreview()}
          </pre>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { Check, Layout } from 'lucide-react';
import { TITLE_PAGE_TEMPLATES, type TitlePageTemplate } from '@/domain/templates';

interface TitlePageEditorProps {
  selectedTemplateId: string;
  bookTitle: string;
  subtitle?: string;
  author?: string;
  publisher?: string;
  onSelectTemplate: (templateId: string) => void;
  onUpdateContent: (content: { subtitle?: string; author?: string; publisher?: string }) => void;
}

export function TitlePageEditor({
  selectedTemplateId,
  bookTitle,
  subtitle,
  author,
  publisher,
  onSelectTemplate,
  onUpdateContent,
}: TitlePageEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const selectedTemplate = TITLE_PAGE_TEMPLATES.find(t => t.id === selectedTemplateId) || TITLE_PAGE_TEMPLATES[0];

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Layout size={20} className="text-teal-500" />
        Title Page Template
      </h3>

      {/* Template Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        {TITLE_PAGE_TEMPLATES.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelectTemplate(template.id)}
            className={`relative p-3 rounded-lg border-2 text-left transition-all hover:shadow-md ${
              selectedTemplateId === template.id
                ? 'border-teal-500 bg-teal-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            {selectedTemplateId === template.id && (
              <div className="absolute top-2 right-2 w-5 h-5 bg-teal-500 rounded-full flex items-center justify-center">
                <Check size={12} className="text-white" />
              </div>
            )}
            
            {/* Mini Preview */}
            <div 
              className="w-full h-24 bg-white border border-slate-200 rounded mb-2 overflow-hidden flex items-center justify-center text-xs"
              dangerouslySetInnerHTML={{ __html: template.preview }}
              style={{ fontSize: '6px', transform: 'scale(0.5)', transformOrigin: 'center' }}
            />
            
            <div className="font-medium text-sm text-slate-700 truncate">
              {template.name}
            </div>
            <div className="text-xs text-slate-500 truncate">
              {template.description}
            </div>
          </button>
        ))}
      </div>

      {/* Content Editor */}
      <div className="bg-slate-50 rounded-lg p-4">
        <h4 className="text-sm font-medium text-slate-700 mb-3">Title Page Content</h4>
        
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Book Title</label>
            <div className="px-3 py-2 bg-white border border-slate-200 rounded text-sm text-slate-700">
              {bookTitle}
            </div>
            <p className="text-xs text-slate-400 mt-1">Edit in book settings</p>
          </div>

          {selectedTemplate.showSubtitle && (
            <div>
              <label className="block text-xs text-slate-500 mb-1">Subtitle</label>
              <input
                type="text"
                value={subtitle || ''}
                onChange={(e) => onUpdateContent({ subtitle: e.target.value })}
                placeholder="Enter subtitle..."
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          )}

          {selectedTemplate.showAuthor && (
            <div>
              <label className="block text-xs text-slate-500 mb-1">Author Name</label>
              <input
                type="text"
                value={author || ''}
                onChange={(e) => onUpdateContent({ author: e.target.value })}
                placeholder="Enter author name..."
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          )}

          {selectedTemplate.showPublisher && (
            <div>
              <label className="block text-xs text-slate-500 mb-1">Publisher</label>
              <input
                type="text"
                value={publisher || ''}
                onChange={(e) => onUpdateContent({ publisher: e.target.value })}
                placeholder="Enter publisher name..."
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* Live Preview */}
      <div className="mt-4">
        <h4 className="text-sm font-medium text-slate-700 mb-2">Preview</h4>
        <div className="bg-white border border-slate-200 rounded-lg p-8 min-h-[300px] flex items-center justify-center">
          <div 
            className={`w-full max-w-md ${
              selectedTemplate.layout === 'centered' ? 'text-center' : 
              selectedTemplate.layout === 'left-aligned' ? 'text-left' : 
              selectedTemplate.layout === 'right-aligned' ? 'text-right' : ''
            }`}
          >
            <h1 
              className="font-bold mb-2"
              style={{ 
                fontSize: `${selectedTemplate.titleStyle.fontScale}rem`,
                textTransform: selectedTemplate.titleStyle.uppercase ? 'uppercase' : 'none',
                letterSpacing: `${selectedTemplate.titleStyle.letterSpacing}em`,
              }}
            >
              {bookTitle}
            </h1>
            {selectedTemplate.showSubtitle && subtitle && (
              <p className="text-lg italic text-slate-600 mb-4">{subtitle}</p>
            )}
            {selectedTemplate.showAuthor && author && (
              <p className="text-base text-slate-700 mb-4">by {author}</p>
            )}
            {selectedTemplate.showPublisher && publisher && (
              <p className="text-sm text-slate-500">{publisher}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

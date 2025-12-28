'use client';

import { useState, useRef } from 'react';
import { Check, Upload, Type, Trash2 } from 'lucide-react';
import { FONT_LIBRARY, type FontDefinition } from '@/domain/templates';

interface FontManagerProps {
  selectedFontId: string;
  customFonts: FontDefinition[];
  onSelectFont: (fontId: string) => void;
  onUploadFont: (font: FontDefinition) => void;
  onDeleteCustomFont: (fontId: string) => void;
}

export function FontManager({
  selectedFontId,
  customFonts,
  onSelectFont,
  onUploadFont,
  onDeleteCustomFont,
}: FontManagerProps) {
  const [activeCategory, setActiveCategory] = useState<'all' | 'serif' | 'sans-serif' | 'display'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allFonts = [...FONT_LIBRARY, ...customFonts];
  const filteredFonts = activeCategory === 'all' 
    ? allFonts 
    : allFonts.filter(f => f.category === activeCategory);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Read font file and create custom font definition
    const fontName = file.name.replace(/\.(ttf|otf|woff|woff2)$/i, '');
    const fontId = `custom-${Date.now()}`;
    
    // Create a blob URL for the font
    const fontUrl = URL.createObjectURL(file);
    
    // Create @font-face rule
    const fontFace = new FontFace(fontName, `url(${fontUrl})`);
    
    try {
      await fontFace.load();
      document.fonts.add(fontFace);
      
      const customFont: FontDefinition = {
        id: fontId,
        name: fontName,
        family: fontName,
        category: 'serif', // Default, user can change
        source: 'custom',
        weights: [400],
        isCustom: true,
      };
      
      onUploadFont(customFont);
    } catch (error) {
      console.error('Failed to load font:', error);
      alert('Failed to load font. Please try a different file.');
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <Type size={20} className="text-teal-500" />
        Font Library
      </h3>

      {/* Category Tabs */}
      <div className="flex gap-1 mb-4 bg-slate-100 p-1 rounded-lg">
        {(['all', 'serif', 'sans-serif', 'display'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`flex-1 px-3 py-1.5 text-sm font-medium rounded transition-colors ${
              activeCategory === cat
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {/* Upload Button */}
      <div className="mb-4">
        <input
          ref={fileInputRef}
          type="file"
          accept=".ttf,.otf,.woff,.woff2"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-slate-300 rounded-lg text-sm text-slate-600 hover:border-teal-400 hover:text-teal-600 transition-colors"
        >
          <Upload size={18} />
          Upload Custom Font (.ttf, .otf, .woff)
        </button>
      </div>

      {/* Font List */}
      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        {filteredFonts.map((font) => (
          <div
            key={font.id}
            className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
              selectedFontId === font.id
                ? 'border-teal-500 bg-teal-50'
                : 'border-slate-200 hover:border-slate-300'
            }`}
            onClick={() => onSelectFont(font.id)}
          >
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
              selectedFontId === font.id 
                ? 'border-teal-500 bg-teal-500' 
                : 'border-slate-300'
            }`}>
              {selectedFontId === font.id && (
                <Check size={12} className="text-white" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm text-slate-700">{font.name}</span>
                {font.isCustom && (
                  <span className="px-1.5 py-0.5 bg-purple-100 text-purple-600 text-xs rounded">
                    Custom
                  </span>
                )}
              </div>
              <div 
                className="text-lg text-slate-600 truncate"
                style={{ fontFamily: font.family }}
              >
                The quick brown fox jumps over the lazy dog
              </div>
            </div>

            {font.isCustom && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteCustomFont(font.id);
                }}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Selected Font Preview */}
      {selectedFontId && (
        <div className="mt-4 p-4 bg-slate-50 rounded-lg">
          <div className="text-xs text-slate-500 uppercase tracking-wide mb-2">Preview</div>
          <div 
            className="text-2xl text-slate-800"
            style={{ fontFamily: allFonts.find(f => f.id === selectedFontId)?.family }}
          >
            Chapter One
          </div>
          <div 
            className="mt-2 text-base text-slate-600 leading-relaxed"
            style={{ fontFamily: allFonts.find(f => f.id === selectedFontId)?.family }}
          >
            It was the best of times, it was the worst of times, it was the age of wisdom, 
            it was the age of foolishness, it was the epoch of belief, it was the epoch of 
            incredulity.
          </div>
        </div>
      )}
    </div>
  );
}

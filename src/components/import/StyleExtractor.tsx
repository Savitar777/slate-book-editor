'use client';

import { useState, useRef } from 'react';
import { Upload, Palette, Type, BookOpen, Check, X, Loader2 } from 'lucide-react';

interface ExtractedStyle {
  fonts: { heading: string; body: string };
  colors: { primary: string; accent: string };
  copyrightFormat?: string;
  titlePageLayout?: 'centered' | 'left-aligned' | 'split';
}

interface StyleExtractorProps {
  onExtract: (styles: ExtractedStyle) => void;
  onClose: () => void;
}

export function StyleExtractor({ onExtract, onClose }: StyleExtractorProps) {
  const [status, setStatus] = useState<'idle' | 'processing' | 'preview' | 'error'>('idle');
  const [fileName, setFileName] = useState<string | null>(null);
  const [extractedStyles, setExtractedStyles] = useState<ExtractedStyle | null>(null);
  const [selectedStyles, setSelectedStyles] = useState({
    fonts: true,
    titlePage: true,
    copyright: true,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setStatus('processing');

    // Simulate style extraction (in real implementation, would parse the file)
    setTimeout(() => {
      // Mock extracted styles
      const mockStyles: ExtractedStyle = {
        fonts: { heading: 'Playfair Display', body: 'Crimson Text' },
        colors: { primary: '#1a1a2e', accent: '#e94560' },
        copyrightFormat: 'standard-fiction',
        titlePageLayout: 'centered',
      };
      
      setExtractedStyles(mockStyles);
      setStatus('preview');
    }, 1500);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleApplyStyles = () => {
    if (extractedStyles) {
      const stylesToApply: ExtractedStyle = {
        fonts: selectedStyles.fonts ? extractedStyles.fonts : { heading: '', body: '' },
        colors: extractedStyles.colors,
        copyrightFormat: selectedStyles.copyright ? extractedStyles.copyrightFormat : undefined,
        titlePageLayout: selectedStyles.titlePage ? extractedStyles.titlePageLayout : undefined,
      };
      onExtract(stylesToApply);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Palette size={20} className="text-teal-500" />
            Extract Book Styles
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {status === 'idle' && (
            <>
              <p className="text-slate-600 mb-4">
                Upload an existing book to extract its fonts, formatting styles, copyright layout, 
                and title page design. Apply these styles to your current manuscript.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".epub,.pdf,.docx"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-teal-400 transition-colors"
              >
                <Upload className="mx-auto text-slate-400 mb-4" size={40} />
                <p className="text-slate-600 mb-2">
                  Upload a book to extract styles
                </p>
                <p className="text-sm text-slate-400">
                  Supported: .epub, .pdf, .docx
                </p>
              </div>
            </>
          )}

          {status === 'processing' && (
            <div className="text-center py-8">
              <Loader2 className="mx-auto animate-spin text-teal-500 mb-4" size={40} />
              <p className="text-slate-700 font-medium">{fileName}</p>
              <p className="text-sm text-slate-500 mt-1">Analyzing book styles...</p>
            </div>
          )}

          {status === 'preview' && extractedStyles && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Select which styles you want to apply to your manuscript:
              </p>

              {/* Fonts */}
              <label className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                <input
                  type="checkbox"
                  checked={selectedStyles.fonts}
                  onChange={(e) => setSelectedStyles({ ...selectedStyles, fonts: e.target.checked })}
                  className="mt-1 w-4 h-4 text-teal-500 rounded border-slate-300 focus:ring-teal-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-medium text-slate-700">
                    <Type size={16} className="text-teal-500" />
                    Fonts
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    Heading: <span style={{ fontFamily: extractedStyles.fonts.heading }}>{extractedStyles.fonts.heading}</span>
                    <br />
                    Body: <span style={{ fontFamily: extractedStyles.fonts.body }}>{extractedStyles.fonts.body}</span>
                  </div>
                </div>
              </label>

              {/* Title Page */}
              <label className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                <input
                  type="checkbox"
                  checked={selectedStyles.titlePage}
                  onChange={(e) => setSelectedStyles({ ...selectedStyles, titlePage: e.target.checked })}
                  className="mt-1 w-4 h-4 text-teal-500 rounded border-slate-300 focus:ring-teal-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-medium text-slate-700">
                    <BookOpen size={16} className="text-teal-500" />
                    Title Page Layout
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    {extractedStyles.titlePageLayout === 'centered' && 'Centered layout with elegant spacing'}
                    {extractedStyles.titlePageLayout === 'left-aligned' && 'Left-aligned literary style'}
                    {extractedStyles.titlePageLayout === 'split' && 'Modern split layout'}
                  </div>
                </div>
              </label>

              {/* Copyright */}
              <label className="flex items-start gap-3 p-4 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                <input
                  type="checkbox"
                  checked={selectedStyles.copyright}
                  onChange={(e) => setSelectedStyles({ ...selectedStyles, copyright: e.target.checked })}
                  className="mt-1 w-4 h-4 text-teal-500 rounded border-slate-300 focus:ring-teal-500"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-medium text-slate-700">
                    <Palette size={16} className="text-teal-500" />
                    Copyright Format
                  </div>
                  <div className="text-sm text-slate-500 mt-1">
                    Standard fiction copyright with full rights statement
                  </div>
                </div>
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          {status === 'preview' && (
            <button
              onClick={handleApplyStyles}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
            >
              <Check size={16} />
              Apply Selected Styles
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useRef } from 'react';
import { Upload, FileText, Book, File, X, Loader2, Check, AlertCircle, BookOpen } from 'lucide-react';
import { importDocxWithChapterDetection, importTextWithChapterDetection, type ImportedChapter } from '@/services/docx-import';

interface ManuscriptImporterProps {
  onImport: (chapters: { title: string; content: string }[], importedChapters?: ImportedChapter[]) => void;
  onClose: () => void;
}

type ImportStatus = 'idle' | 'uploading' | 'processing' | 'success' | 'error';

interface ImportResult {
  chapters: { title: string; content: string }[];
  importedChapters?: ImportedChapter[];
  detectedHeadings: number;
}

export function ManuscriptImporter({ onImport, onClose }: ManuscriptImporterProps) {
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setStatus('uploading');
    setErrorMessage(null);

    try {
      const extension = file.name.split('.').pop()?.toLowerCase();

      if (extension === 'txt' || extension === 'md') {
        // Handle plain text with chapter detection
        const text = await file.text();
        setStatus('processing');
        const result = importTextWithChapterDetection(text, file.name);
        const legacyChapters = result.chapters.map(ch => ({
          title: ch.title,
          content: ch.content.blocks.map(b => 
            b.type === 'paragraph' ? b.spans.map(s => s.text).join('') :
            b.type === 'heading' ? b.spans.map(s => s.text).join('') :
            b.type === 'sceneBreak' ? '* * *' : ''
          ).join('\n\n'),
        }));
        setImportResult({
          chapters: legacyChapters,
          importedChapters: result.chapters,
          detectedHeadings: result.detectedHeadings,
        });
        setStatus('success');
      } else if (extension === 'docx') {
        // DOCX handling with mammoth.js and chapter detection
        setStatus('processing');
        try {
          const result = await importDocxWithChapterDetection(file);
          const legacyChapters = result.chapters.map(ch => ({
            title: ch.title,
            content: ch.content.blocks.map(b => 
              b.type === 'paragraph' ? b.spans.map(s => s.text).join('') :
              b.type === 'heading' ? b.spans.map(s => s.text).join('') :
              b.type === 'sceneBreak' ? '* * *' : ''
            ).join('\n\n'),
          }));
          setImportResult({
            chapters: legacyChapters,
            importedChapters: result.chapters,
            detectedHeadings: result.detectedHeadings,
          });
          setStatus('success');
        } catch (docxErr) {
          console.error('DOCX import error:', docxErr);
          setErrorMessage('Failed to import DOCX file. The file may be corrupted or in an unsupported format.');
          setStatus('error');
        }
      } else if (extension === 'epub') {
        // EPUB handling - would need epub.js or similar
        setStatus('processing');
        setErrorMessage('EPUB import is coming soon. For now, please use .txt files.');
        setStatus('error');
      } else if (extension === 'pdf') {
        // PDF handling - would need pdf.js
        setStatus('processing');
        setErrorMessage('PDF import is coming soon. For now, please use .txt files.');
        setStatus('error');
      } else {
        setErrorMessage(`Unsupported file type: .${extension}`);
        setStatus('error');
      }
    } catch (err) {
      console.error('Import error:', err);
      setErrorMessage('Failed to import file. Please try again.');
      setStatus('error');
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'uploading':
      case 'processing':
        return <Loader2 className="animate-spin text-teal-500" size={24} />;
      case 'success':
        return <Check className="text-green-500" size={24} />;
      case 'error':
        return <AlertCircle className="text-red-500" size={24} />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">Import Manuscript</h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Upload Area */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.docx,.epub,.pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <div 
            onClick={() => status === 'idle' && fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              status === 'idle' 
                ? 'border-slate-300 hover:border-teal-400 cursor-pointer' 
                : 'border-slate-200'
            }`}
          >
            {status === 'idle' ? (
              <>
                <Upload className="mx-auto text-slate-400 mb-4" size={40} />
                <p className="text-slate-600 mb-2">
                  Click to upload your manuscript or drag and drop
                </p>
                <p className="text-sm text-slate-400">
                  Supported formats: .txt, .md, .docx (with chapter detection)
                </p>
              </>
            ) : (
              <div className="py-4">
                {getStatusIcon()}
                <p className="mt-3 text-slate-700 font-medium">{fileName}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {status === 'uploading' && 'Uploading...'}
                  {status === 'processing' && 'Processing document and detecting chapters...'}
                  {status === 'success' && importResult && (
                    <span className="flex flex-col items-center gap-1">
                      <span className="text-green-600 font-medium">Import successful!</span>
                      <span className="flex items-center gap-2 text-slate-600">
                        <BookOpen size={14} />
                        {importResult.chapters.length} chapter{importResult.chapters.length !== 1 ? 's' : ''} detected
                      </span>
                    </span>
                  )}
                  {status === 'error' && errorMessage}
                </p>
              </div>
            )}
          </div>

          {/* Format Info */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <FileText className="text-blue-500" size={20} />
              <div>
                <div className="text-sm font-medium text-slate-700">.docx</div>
                <div className="text-xs text-slate-500">Word documents</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <Book className="text-green-500" size={20} />
              <div>
                <div className="text-sm font-medium text-slate-700">.epub</div>
                <div className="text-xs text-slate-500">eBook files</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <File className="text-red-500" size={20} />
              <div>
                <div className="text-sm font-medium text-slate-700">.pdf</div>
                <div className="text-xs text-slate-500">PDF documents</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <FileText className="text-slate-500" size={20} />
              <div>
                <div className="text-sm font-medium text-slate-700">.txt</div>
                <div className="text-xs text-slate-500">Plain text</div>
              </div>
            </div>
          </div>
        </div>

        {/* Chapter Preview */}
        {status === 'success' && importResult && importResult.chapters.length > 1 && (
          <div className="px-6 pb-4">
            <div className="bg-slate-50 rounded-lg p-4 max-h-48 overflow-y-auto">
              <p className="text-sm font-medium text-slate-700 mb-2">Detected Chapters:</p>
              <ul className="space-y-1">
                {importResult.chapters.map((ch, idx) => (
                  <li key={idx} className="text-sm text-slate-600 flex items-center gap-2">
                    <span className="w-6 h-6 rounded bg-teal-100 text-teal-700 flex items-center justify-center text-xs font-medium">
                      {idx + 1}
                    </span>
                    {ch.title}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          {status === 'error' && (
            <button
              onClick={() => {
                setStatus('idle');
                setErrorMessage(null);
                setFileName(null);
                setImportResult(null);
              }}
              className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
            >
              Try Again
            </button>
          )}
          {status === 'success' && importResult && (
            <button
              onClick={() => onImport(importResult.chapters, importResult.importedChapters)}
              className="px-4 py-2 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
            >
              Import {importResult.chapters.length} Chapter{importResult.chapters.length !== 1 ? 's' : ''}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

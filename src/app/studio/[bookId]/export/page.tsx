'use client';

import { useState, useEffect } from 'react';
import { useBookStore } from '@/store';
import { generateEpub, downloadBlob } from '@/services/export-epub';
import { generatePrintHtml, openPrintDialog } from '@/services/export-pdf';
import { exportBookAsDocx } from '@/services/chapter-io';
import { FileText, Book, Loader2, CheckCircle, AlertCircle, FileType, Settings, Printer } from 'lucide-react';
import { PrintLayoutSettingsModal } from '@/components/export/PrintLayoutSettings';
import { PrintLayoutSettings, DEFAULT_PRINT_SETTINGS, getTrimSize } from '@/domain/print-settings';

type ExportStatus = 'idle' | 'exporting' | 'success' | 'error';

export default function ExportPage() {
  const { currentBook, chapters, currentTheme } = useBookStore();
  const [epubStatus, setEpubStatus] = useState<ExportStatus>('idle');
  const [pdfStatus, setPdfStatus] = useState<ExportStatus>('idle');
  const [docxStatus, setDocxStatus] = useState<ExportStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPrintSettings, setShowPrintSettings] = useState(false);
  const [printSettings, setPrintSettings] = useState<PrintLayoutSettings>(DEFAULT_PRINT_SETTINGS);

  // Load print settings from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('slate-print-settings');
      if (stored) {
        setPrintSettings({ ...DEFAULT_PRINT_SETTINGS, ...JSON.parse(stored) });
      }
    } catch (err) {
      console.error('Failed to load print settings:', err);
    }
  }, []);

  // Save print settings
  const handleSavePrintSettings = (settings: PrintLayoutSettings) => {
    setPrintSettings(settings);
    try {
      localStorage.setItem('slate-print-settings', JSON.stringify(settings));
    } catch (err) {
      console.error('Failed to save print settings:', err);
    }
  };

  const handleExportEpub = async () => {
    if (!currentBook || !currentTheme || chapters.length === 0) return;

    setEpubStatus('exporting');
    setErrorMessage(null);

    try {
      const blob = await generateEpub(currentBook, chapters, currentTheme);
      const filename = `${currentBook.title.replace(/[^a-z0-9]/gi, '_')}.epub`;
      downloadBlob(blob, filename);
      setEpubStatus('success');
      
      setTimeout(() => setEpubStatus('idle'), 3000);
    } catch (err) {
      console.error('EPUB export failed:', err);
      setErrorMessage(err instanceof Error ? err.message : 'Export failed');
      setEpubStatus('error');
    }
  };

  const handleExportPdf = async () => {
    if (!currentBook || !currentTheme || chapters.length === 0) return;

    setPdfStatus('exporting');
    setErrorMessage(null);

    try {
      const html = generatePrintHtml(currentBook, chapters, currentTheme, printSettings);
      openPrintDialog(html);
      setPdfStatus('success');
      
      setTimeout(() => setPdfStatus('idle'), 3000);
    } catch (err) {
      console.error('PDF export failed:', err);
      setErrorMessage(err instanceof Error ? err.message : 'Export failed');
      setPdfStatus('error');
    }
  };

  const currentTrimSize = getTrimSize(printSettings.trimSize);

  const handleExportDocx = async () => {
    if (!currentBook || chapters.length === 0) return;

    setDocxStatus('exporting');
    setErrorMessage(null);

    try {
      const blob = await exportBookAsDocx(currentBook, chapters);
      const filename = `${currentBook.title.replace(/[^a-z0-9]/gi, '_')}.docx`;
      downloadBlob(blob, filename);
      setDocxStatus('success');
      
      setTimeout(() => setDocxStatus('idle'), 3000);
    } catch (err) {
      console.error('DOCX export failed:', err);
      setErrorMessage(err instanceof Error ? err.message : 'Export failed');
      setDocxStatus('error');
    }
  };

  const getStatusIcon = (status: ExportStatus) => {
    switch (status) {
      case 'exporting':
        return <Loader2 className="animate-spin text-accent-500" size={24} />;
      case 'success':
        return <CheckCircle className="text-green-500" size={24} />;
      case 'error':
        return <AlertCircle className="text-red-500" size={24} />;
      default:
        return null;
    }
  };

  const canExport = currentBook && currentTheme && chapters.length > 0;

  return (
    <div className="h-full overflow-auto bg-canvas-50 p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-semibold text-ink-800 mb-2">
          Export Your Book
        </h1>
        <p className="text-ink-500 mb-8">
          Generate publication-ready files for your manuscript.
        </p>

        {!canExport && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <p className="text-amber-800 text-sm">
              {chapters.length === 0
                ? 'Add some chapters before exporting.'
                : 'Loading book data...'}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* EPUB Export */}
          <div className="bg-white rounded-xl border border-canvas-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center">
                  <Book className="text-accent-600" size={24} />
                </div>
                <div>
                  <h2 className="font-semibold text-ink-800">EPUB</h2>
                  <p className="text-sm text-ink-500">For eBook readers</p>
                </div>
              </div>
              {getStatusIcon(epubStatus)}
            </div>

            <p className="text-sm text-ink-500 mb-4">
              Generate a valid EPUB 3 file compatible with Kindle, Apple Books,
              Kobo, and other eBook platforms.
            </p>

            <ul className="text-xs text-ink-400 mb-4 space-y-1">
              <li>• Reflowable text for any screen size</li>
              <li>• Embedded styles from your theme</li>
              <li>• Auto-generated table of contents</li>
            </ul>

            <button
              onClick={handleExportEpub}
              disabled={!canExport || epubStatus === 'exporting'}
              className="w-full px-4 py-2.5 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {epubStatus === 'exporting' ? 'Generating...' : 'Download EPUB'}
            </button>
          </div>

          {/* PDF Export */}
          <div className="bg-white rounded-xl border border-canvas-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <FileText className="text-red-600" size={24} />
                </div>
                <div>
                  <h2 className="font-semibold text-ink-800">PDF</h2>
                  <p className="text-sm text-ink-500">For print</p>
                </div>
              </div>
              {getStatusIcon(pdfStatus)}
            </div>

            <p className="text-sm text-ink-500 mb-4">
              Generate a print-ready PDF with your book&apos;s formatting applied.
              Uses your browser&apos;s print dialog.
            </p>

            <ul className="text-xs text-ink-400 mb-4 space-y-1">
              <li>• {currentTrimSize.name} trim size</li>
              <li>• {printSettings.pageNumbering.enabled ? 'Page numbers enabled' : 'No page numbers'}</li>
              <li>• {printSettings.ornaments.enabled ? 'Chapter ornaments' : 'No ornaments'}</li>
            </ul>

            <div className="flex gap-2">
              <button
                onClick={() => setShowPrintSettings(true)}
                className="px-3 py-2.5 border border-canvas-300 text-ink-600 rounded-lg hover:bg-canvas-50 transition-colors"
                title="Print Layout Settings"
              >
                <Settings size={18} />
              </button>
              <button
                onClick={handleExportPdf}
                disabled={!canExport || pdfStatus === 'exporting'}
                className="flex-1 px-4 py-2.5 bg-ink-700 text-white rounded-lg hover:bg-ink-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {pdfStatus === 'exporting' ? 'Preparing...' : 'Print / Save PDF'}
              </button>
            </div>
          </div>

          {/* DOCX Export */}
          <div className="bg-white rounded-xl border border-canvas-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileType className="text-blue-600" size={24} />
                </div>
                <div>
                  <h2 className="font-semibold text-ink-800">DOCX</h2>
                  <p className="text-sm text-ink-500">For Word editors</p>
                </div>
              </div>
              {getStatusIcon(docxStatus)}
            </div>

            <p className="text-sm text-ink-500 mb-4">
              Export as a Microsoft Word document for editing or
              submission to publishers and agents.
            </p>

            <ul className="text-xs text-ink-400 mb-4 space-y-1">
              <li>• Standard manuscript formatting</li>
              <li>• Title page with author info</li>
              <li>• Compatible with Word, Google Docs</li>
            </ul>

            <button
              onClick={handleExportDocx}
              disabled={!currentBook || chapters.length === 0 || docxStatus === 'exporting'}
              className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {docxStatus === 'exporting' ? 'Generating...' : 'Download DOCX'}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 text-sm">{errorMessage}</p>
          </div>
        )}

        {/* Determinism Note */}
        <div className="mt-8 p-4 bg-canvas-100 rounded-lg border border-canvas-200">
          <h3 className="text-sm font-medium text-ink-700 mb-2">
            Deterministic Exports
          </h3>
          <p className="text-xs text-ink-500">
            Exports are deterministic: the same manuscript content + theme will
            always produce the same output files. This ensures consistency for
            publishing workflows.
          </p>
        </div>

        {/* Print Layout Settings Summary */}
        <div className="mt-6 p-4 bg-white rounded-lg border border-canvas-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Printer className="text-ink-400" size={20} />
              <div>
                <h3 className="text-sm font-medium text-ink-700">Print Layout Settings</h3>
                <p className="text-xs text-ink-500">
                  {currentTrimSize.name} • 
                  {printSettings.mirrorMargins ? ' Mirror margins' : ' Standard margins'} • 
                  {printSettings.pageNumbering.enabled ? ` Page numbers (${printSettings.pageNumbering.position})` : ' No page numbers'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowPrintSettings(true)}
              className="px-3 py-1.5 text-sm text-accent-600 hover:bg-accent-50 rounded-lg transition-colors"
            >
              Configure
            </button>
          </div>
        </div>
      </div>

      {/* Print Layout Settings Modal */}
      <PrintLayoutSettingsModal
        isOpen={showPrintSettings}
        onClose={() => setShowPrintSettings(false)}
        settings={printSettings}
        onSave={handleSavePrintSettings}
      />
    </div>
  );
}

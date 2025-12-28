'use client';

import { useState, useMemo } from 'react';
import { useBookStore } from '@/store';
import { blockDocToHtml } from '@/serializers/block-to-html';
import { ChevronLeft, ChevronRight, X, Type, Search, Quote } from 'lucide-react';

type DeviceType = 'ipad' | 'paperwhite' | 'phone' | 'print';

const DEVICES: { id: DeviceType; label: string; width: number; height: number }[] = [
  { id: 'ipad', label: 'iPad', width: 600, height: 800 },
  { id: 'paperwhite', label: 'Paperwhite', width: 350, height: 500 },
  { id: 'phone', label: 'Phone', width: 320, height: 568 },
  { id: 'print', label: '6×9 Print', width: 432, height: 648 },
];

const FONTS = ['Palatino', 'Georgia', 'Merriweather', 'Times New Roman', 'Crimson Text'];

export default function PreviewPage() {
  const { chapters, currentTheme } = useBookStore();
  const [deviceType, setDeviceType] = useState<DeviceType>('ipad');
  const [selectedFont, setSelectedFont] = useState('Palatino');
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [showPreviewer, setShowPreviewer] = useState(true);

  const currentChapter = chapters[currentChapterIndex];
  const currentDevice = DEVICES.find(d => d.id === deviceType) || DEVICES[0];

  const previewHtml = useMemo(() => {
    if (!currentChapter || !currentTheme) return '';

    const contentHtml = blockDocToHtml(currentChapter.doc, currentTheme, {
      forPrint: deviceType === 'print',
      includeStyles: true,
    });

    const titleHtml = currentChapter.options.hideTitle
      ? ''
      : `<h1 style="text-align: center; font-size: 1.5em; margin-bottom: 1em; font-weight: bold;">${currentChapter.title}</h1>`;

    return titleHtml + contentHtml;
  }, [currentChapter, currentTheme, deviceType]);

  if (!currentTheme) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-100">
        <p className="text-slate-400">Loading theme...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex bg-slate-100">
      {/* Main Preview Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative">
        {chapters.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            No chapters to preview. Write some content first.
          </div>
        ) : (
          <>
            {/* Chapter Navigation Arrows */}
            <button
              onClick={() => setCurrentChapterIndex(Math.max(0, currentChapterIndex - 1))}
              disabled={currentChapterIndex === 0}
              className="absolute left-8 top-1/2 -translate-y-1/2 p-3 text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={32} />
            </button>
            <button
              onClick={() => setCurrentChapterIndex(Math.min(chapters.length - 1, currentChapterIndex + 1))}
              disabled={currentChapterIndex === chapters.length - 1}
              className="absolute right-8 top-1/2 -translate-y-1/2 p-3 text-slate-400 hover:text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight size={32} />
            </button>

            {/* Device Frame */}
            <div
              className={`bg-white shadow-2xl overflow-hidden ${
                deviceType === 'paperwhite'
                  ? 'rounded-3xl border-[12px] border-slate-800'
                  : deviceType === 'ipad'
                  ? 'rounded-2xl border-[10px] border-slate-300'
                  : deviceType === 'phone'
                  ? 'rounded-3xl border-[8px] border-slate-800'
                  : 'border border-slate-300'
              }`}
              style={{
                width: currentDevice.width,
                height: currentDevice.height,
              }}
            >
              <div
                className="h-full overflow-auto p-6"
                style={{
                  fontFamily: selectedFont,
                  fontSize: deviceType === 'phone' ? '14px' : '16px',
                  lineHeight: 1.7,
                  backgroundColor: deviceType === 'paperwhite' ? '#f5f5dc' : 'white',
                }}
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            </div>

            {/* Device Label */}
            <div className="mt-4 text-sm text-slate-500">
              {currentDevice.label}
            </div>

            {/* Device Dots */}
            <div className="flex items-center gap-2 mt-3">
              {DEVICES.map((device) => (
                <button
                  key={device.id}
                  onClick={() => setDeviceType(device.id)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    deviceType === device.id ? 'bg-slate-600' : 'bg-slate-300 hover:bg-slate-400'
                  }`}
                  title={device.label}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Right Panel - Previewer Controls */}
      {showPreviewer && (
        <div className="w-64 bg-white border-l border-slate-200 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
            <span className="text-sm font-medium text-slate-700">Previewer</span>
            <button 
              onClick={() => setShowPreviewer(false)}
              className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Device Selector */}
          <div className="p-4 border-b border-slate-200">
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
              Device
            </label>
            <select
              value={deviceType}
              onChange={(e) => setDeviceType(e.target.value as DeviceType)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:outline-none"
            >
              {DEVICES.map((device) => (
                <option key={device.id} value={device.id}>
                  {device.label}
                </option>
              ))}
            </select>
          </div>

          {/* Font Selector */}
          <div className="p-4 border-b border-slate-200">
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
              Preview Font
            </label>
            <select
              value={selectedFont}
              onChange={(e) => setSelectedFont(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-teal-500 focus:outline-none"
            >
              {FONTS.map((font) => (
                <option key={font} value={font} style={{ fontFamily: font }}>
                  {font}
                </option>
              ))}
            </select>
          </div>

          {/* Chapter Navigation */}
          <div className="p-4 flex-1">
            <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
              Chapter
            </label>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentChapterIndex(Math.max(0, currentChapterIndex - 1))}
                disabled={currentChapterIndex === 0}
                className="px-3 py-1.5 text-sm text-teal-600 border border-teal-300 rounded hover:bg-teal-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ‹‹ Chapter
              </button>
              <button
                onClick={() => setCurrentChapterIndex(Math.min(chapters.length - 1, currentChapterIndex + 1))}
                disabled={currentChapterIndex === chapters.length - 1 || chapters.length === 0}
                className="px-3 py-1.5 text-sm text-teal-600 border border-teal-300 rounded hover:bg-teal-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Chapter ››
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Previewer Button */}
      {!showPreviewer && (
        <button
          onClick={() => setShowPreviewer(true)}
          className="absolute right-4 top-20 p-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:bg-slate-50 transition-colors"
          title="Show Previewer"
        >
          <Type size={18} className="text-slate-600" />
        </button>
      )}
    </div>
  );
}

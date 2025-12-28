'use client';

import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Search, Type, Quote } from 'lucide-react';

interface DevicePreviewProps {
  content: string;
  chapterTitle: string;
  currentPage: number;
  totalPages: number;
  onPrevPage: () => void;
  onNextPage: () => void;
  onClose: () => void;
}

type DeviceType = 'ipad' | 'kindle' | 'phone';

const DEVICES = {
  ipad: { name: 'iPad', width: 280, height: 380, bezel: 12, radius: 16 },
  kindle: { name: 'Kindle', width: 240, height: 340, bezel: 20, radius: 12 },
  phone: { name: 'Phone', width: 180, height: 320, bezel: 8, radius: 24 },
};

const PREVIEW_FONTS = ['Palatino', 'Georgia', 'Merriweather', 'Times New Roman', 'Crimson Text'];

export function DevicePreview({
  content,
  chapterTitle,
  currentPage,
  totalPages,
  onPrevPage,
  onNextPage,
  onClose,
}: DevicePreviewProps) {
  const [device, setDevice] = useState<DeviceType>('ipad');
  const [font, setFont] = useState('Palatino');
  
  const deviceConfig = DEVICES[device];

  return (
    <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <span className="text-sm font-medium text-slate-700">Previewer</span>
        <button 
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-200">
        {/* Device Selector */}
        <select
          value={device}
          onChange={(e) => setDevice(e.target.value as DeviceType)}
          className="flex-1 px-2 py-1.5 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
        >
          <option value="ipad">iPad</option>
          <option value="kindle">Kindle</option>
          <option value="phone">Phone</option>
        </select>

        {/* Font Selector */}
        <select
          value={font}
          onChange={(e) => setFont(e.target.value)}
          className="flex-1 px-2 py-1.5 border border-slate-300 rounded text-sm focus:border-teal-500 focus:outline-none"
        >
          {PREVIEW_FONTS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {/* Toolbar Icons */}
      <div className="flex items-center justify-end gap-1 px-4 py-2 border-b border-slate-200">
        <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors">
          <Search size={16} />
        </button>
        <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors">
          <Type size={16} />
        </button>
        <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors">
          <Quote size={16} />
        </button>
      </div>

      {/* Device Preview */}
      <div className="flex-1 flex items-center justify-center p-4 bg-slate-50">
        <div
          className="relative bg-slate-800 shadow-xl"
          style={{
            width: deviceConfig.width,
            height: deviceConfig.height,
            borderRadius: deviceConfig.radius,
            padding: deviceConfig.bezel,
          }}
        >
          {/* Screen */}
          <div 
            className="w-full h-full bg-white overflow-hidden flex flex-col"
            style={{ 
              borderRadius: Math.max(0, deviceConfig.radius - deviceConfig.bezel / 2),
              backgroundColor: device === 'kindle' ? '#f5f5dc' : 'white',
            }}
          >
            {/* Content */}
            <div 
              className="flex-1 overflow-hidden p-3"
              style={{ fontFamily: font }}
            >
              {/* Chapter Title */}
              <div className="text-center mb-3">
                <div className="text-[8px] text-slate-400 uppercase tracking-wider mb-1">
                  Chapter {currentPage}
                </div>
                <h2 className="text-sm font-bold text-slate-800">
                  {chapterTitle}
                </h2>
              </div>

              {/* Content Preview */}
              <div 
                className="text-[9px] leading-relaxed text-slate-700"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-center gap-4 px-4 py-3 border-t border-slate-200">
        <button
          onClick={onPrevPage}
          disabled={currentPage <= 1}
          className="flex items-center gap-1 px-3 py-1.5 text-sm text-teal-600 border border-teal-300 rounded hover:bg-teal-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={14} />
          Chapter
        </button>
        <button
          onClick={onNextPage}
          disabled={currentPage >= totalPages}
          className="flex items-center gap-1 px-3 py-1.5 text-sm text-teal-600 border border-teal-300 rounded hover:bg-teal-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Chapter
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

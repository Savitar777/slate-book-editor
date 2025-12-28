'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  X, 
  Moon, 
  Sun, 
  Volume2, 
  VolumeX,
  Clock,
  Target,
  Maximize,
  Type,
  AlignCenter,
  AlignLeft,
  Minus,
  Plus,
  Coffee,
  Sunset,
  TreePine,
  Waves,
  Cloud,
  Flame as Fire
} from 'lucide-react';

// Ambient theme configurations
const AMBIENT_THEMES = [
  { id: 'minimal', name: 'Minimal', bg: 'bg-white', text: 'text-gray-900', accent: 'bg-gray-100', icon: Sun },
  { id: 'dark', name: 'Dark', bg: 'bg-gray-900', text: 'text-gray-100', accent: 'bg-gray-800', icon: Moon },
  { id: 'sepia', name: 'Sepia', bg: 'bg-amber-50', text: 'text-amber-900', accent: 'bg-amber-100', icon: Coffee },
  { id: 'forest', name: 'Forest', bg: 'bg-emerald-950', text: 'text-emerald-100', accent: 'bg-emerald-900', icon: TreePine },
  { id: 'ocean', name: 'Ocean', bg: 'bg-slate-900', text: 'text-cyan-100', accent: 'bg-slate-800', icon: Waves },
  { id: 'sunset', name: 'Sunset', bg: 'bg-orange-950', text: 'text-orange-100', accent: 'bg-orange-900', icon: Sunset },
  { id: 'cloudy', name: 'Cloudy', bg: 'bg-slate-200', text: 'text-slate-800', accent: 'bg-slate-300', icon: Cloud },
  { id: 'fireplace', name: 'Fireplace', bg: 'bg-stone-900', text: 'text-amber-100', accent: 'bg-stone-800', icon: Fire },
];

// Font options for zen mode
const ZEN_FONTS = [
  { id: 'georgia', name: 'Georgia', family: 'Georgia, serif' },
  { id: 'merriweather', name: 'Merriweather', family: 'Merriweather, serif' },
  { id: 'lora', name: 'Lora', family: 'Lora, serif' },
  { id: 'source-serif', name: 'Source Serif', family: 'Source Serif Pro, serif' },
  { id: 'inter', name: 'Inter', family: 'Inter, sans-serif' },
  { id: 'mono', name: 'Mono', family: 'JetBrains Mono, monospace' },
];

interface ZenModeProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  onContentChange: (content: string) => void;
  chapterTitle: string;
  wordCount: number;
  dailyGoal: number;
}

export function ZenMode({
  isOpen,
  onClose,
  content,
  onContentChange,
  chapterTitle,
  wordCount,
  dailyGoal,
}: ZenModeProps) {
  const [theme, setTheme] = useState(AMBIENT_THEMES[0]);
  const [font, setFont] = useState(ZEN_FONTS[0]);
  const [fontSize, setFontSize] = useState(20);
  const [lineHeight, setLineHeight] = useState(1.8);
  const [textWidth, setTextWidth] = useState(680);
  const [textAlign, setTextAlign] = useState<'left' | 'center'>('left');
  const [showControls, setShowControls] = useState(true);
  const [typewriterMode, setTypewriterMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sessionWords, setSessionWords] = useState(0);
  const [sessionTime, setSessionTime] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const startWordCount = useRef(wordCount);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Enter fullscreen when zen mode opens
  useEffect(() => {
    if (isOpen) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      startWordCount.current = wordCount;
      setSessionWords(0);
      setSessionTime(0);
      setIsTimerRunning(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsTimerRunning(false);
    }
  }, [isOpen, wordCount]);

  // Timer for session
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setSessionTime(t => t + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  // Update session words
  useEffect(() => {
    setSessionWords(Math.max(0, wordCount - startWordCount.current));
  }, [wordCount]);

  // Auto-hide controls
  useEffect(() => {
    const handleMouseMove = () => {
      setShowControls(true);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    };

    if (isOpen) {
      window.addEventListener('mousemove', handleMouseMove);
      handleMouseMove();
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      // Escape to exit
      if (e.key === 'Escape') {
        onClose();
      }
      
      // Ctrl+Plus/Minus for font size
      if ((e.ctrlKey || e.metaKey) && e.key === '=') {
        e.preventDefault();
        setFontSize(s => Math.min(32, s + 2));
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault();
        setFontSize(s => Math.max(14, s - 2));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Typewriter sound effect (simple click)
  const playTypeSound = useCallback(() => {
    if (soundEnabled && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  }, [soundEnabled]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    if (newContent.length > content.length) {
      playTypeSound();
    }
    onContentChange(newContent);
    
    // Typewriter mode - keep cursor centered
    if (typewriterMode && textareaRef.current) {
      const textarea = textareaRef.current;
      const lineHeight = parseInt(getComputedStyle(textarea).lineHeight);
      const lines = textarea.value.substr(0, textarea.selectionStart).split('\n').length;
      const scrollTop = (lines * lineHeight) - (textarea.clientHeight / 2);
      textarea.scrollTop = Math.max(0, scrollTop);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const goalProgress = dailyGoal > 0 ? Math.min(100, (sessionWords / dailyGoal) * 100) : 0;

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-[100] ${theme.bg} ${theme.text} transition-colors duration-500`}>
      {/* Hidden audio element for typewriter sound */}
      <audio ref={audioRef} src="data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU" preload="auto" />
      
      {/* Top Controls Bar */}
      <div 
        className={`absolute top-0 left-0 right-0 p-4 flex items-center justify-between transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Left: Theme & Font Controls */}
        <div className="flex items-center gap-2">
          {/* Theme Picker */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-black/10 backdrop-blur-sm">
            {AMBIENT_THEMES.map(t => (
              <button
                key={t.id}
                onClick={() => setTheme(t)}
                className={`p-2 rounded-md transition-all ${
                  theme.id === t.id ? 'bg-white/20 scale-110' : 'hover:bg-white/10'
                }`}
                title={t.name}
              >
                <t.icon size={16} />
              </button>
            ))}
          </div>
          
          {/* Font Picker */}
          <select
            value={font.id}
            onChange={(e) => setFont(ZEN_FONTS.find(f => f.id === e.target.value) || ZEN_FONTS[0])}
            className={`px-3 py-2 rounded-lg bg-black/10 backdrop-blur-sm border-none text-sm ${theme.text} focus:outline-none`}
          >
            {ZEN_FONTS.map(f => (
              <option key={f.id} value={f.id} style={{ fontFamily: f.family }}>
                {f.name}
              </option>
            ))}
          </select>
          
          {/* Font Size */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-black/10 backdrop-blur-sm">
            <button
              onClick={() => setFontSize(s => Math.max(14, s - 2))}
              className="p-2 rounded hover:bg-white/10"
              title="Decrease font size"
            >
              <Minus size={14} />
            </button>
            <span className="px-2 text-sm min-w-[3rem] text-center">{fontSize}px</span>
            <button
              onClick={() => setFontSize(s => Math.min(32, s + 2))}
              className="p-2 rounded hover:bg-white/10"
              title="Increase font size"
            >
              <Plus size={14} />
            </button>
          </div>
          
          {/* Text Width */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/10 backdrop-blur-sm">
            <Type size={14} />
            <input
              type="range"
              min="500"
              max="900"
              value={textWidth}
              onChange={(e) => setTextWidth(parseInt(e.target.value))}
              className="w-20 accent-current"
            />
          </div>
          
          {/* Text Align */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-black/10 backdrop-blur-sm">
            <button
              onClick={() => setTextAlign('left')}
              className={`p-2 rounded ${textAlign === 'left' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            >
              <AlignLeft size={14} />
            </button>
            <button
              onClick={() => setTextAlign('center')}
              className={`p-2 rounded ${textAlign === 'center' ? 'bg-white/20' : 'hover:bg-white/10'}`}
            >
              <AlignCenter size={14} />
            </button>
          </div>
        </div>
        
        {/* Right: Mode toggles & Exit */}
        <div className="flex items-center gap-2">
          {/* Typewriter Mode Toggle */}
          <button
            onClick={() => setTypewriterMode(!typewriterMode)}
            className={`px-3 py-2 rounded-lg backdrop-blur-sm text-sm flex items-center gap-2 transition-colors ${
              typewriterMode ? 'bg-white/20' : 'bg-black/10 hover:bg-white/10'
            }`}
            title="Typewriter Mode - Keep cursor centered"
          >
            <Type size={14} />
            Typewriter
          </button>
          
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-lg backdrop-blur-sm transition-colors ${
              soundEnabled ? 'bg-white/20' : 'bg-black/10 hover:bg-white/10'
            }`}
            title={soundEnabled ? 'Mute sounds' : 'Enable typing sounds'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          
          {/* Exit Button */}
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-black/10 backdrop-blur-sm hover:bg-red-500/20 transition-colors"
            title="Exit Zen Mode (Esc)"
          >
            <X size={18} />
          </button>
        </div>
      </div>
      
      {/* Chapter Title */}
      <div 
        className={`absolute top-20 left-0 right-0 text-center transition-opacity duration-300 ${
          showControls ? 'opacity-60' : 'opacity-0'
        }`}
      >
        <h2 className="text-lg font-medium opacity-60">{chapterTitle}</h2>
      </div>
      
      {/* Main Writing Area */}
      <div className="h-full flex items-center justify-center pt-24 pb-32 px-8">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleTextChange}
          placeholder="Start writing..."
          className={`w-full h-full resize-none bg-transparent border-none focus:outline-none ${theme.text} placeholder:opacity-30`}
          style={{
            maxWidth: `${textWidth}px`,
            fontFamily: font.family,
            fontSize: `${fontSize}px`,
            lineHeight: lineHeight,
            textAlign: textAlign,
          }}
          autoFocus
        />
      </div>
      
      {/* Bottom Stats Bar */}
      <div 
        className={`absolute bottom-0 left-0 right-0 p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-center gap-8">
          {/* Session Time */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-black/10 backdrop-blur-sm">
            <Clock size={16} />
            <span className="text-sm font-medium">{formatTime(sessionTime)}</span>
          </div>
          
          {/* Session Words */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-black/10 backdrop-blur-sm">
            <Type size={16} />
            <span className="text-sm font-medium">+{sessionWords} words</span>
          </div>
          
          {/* Total Words */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-black/10 backdrop-blur-sm">
            <span className="text-sm">{wordCount.toLocaleString()} total</span>
          </div>
          
          {/* Goal Progress */}
          {dailyGoal > 0 && (
            <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-black/10 backdrop-blur-sm">
              <Target size={16} />
              <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-current rounded-full transition-all duration-300"
                  style={{ width: `${goalProgress}%` }}
                />
              </div>
              <span className="text-sm">{Math.round(goalProgress)}%</span>
            </div>
          )}
        </div>
        
        {/* Keyboard Hints */}
        <div className="text-center mt-3 opacity-40 text-xs">
          <span className="mx-2">Esc to exit</span>
          <span className="mx-2">Ctrl+/- for font size</span>
          <span className="mx-2">Move mouse to show controls</span>
        </div>
      </div>
    </div>
  );
}

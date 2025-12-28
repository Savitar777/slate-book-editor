'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { SpellCheck, Plus, X } from 'lucide-react';
import { 
  getSpellingSuggestions, 
  isWordMisspelledWithCustomDict, 
  addToCustomDictionary, 
  saveCustomDictionary,
  loadCustomDictionary 
} from '@/services/spellcheck';
import type { Editor } from '@tiptap/react';

interface SpellcheckContextMenuProps {
  editor: Editor | null;
  enabled: boolean;
}

interface MenuPosition {
  x: number;
  y: number;
}

interface WordInfo {
  word: string;
  start: number;
  end: number;
}

export function SpellcheckContextMenu({ editor, enabled }: SpellcheckContextMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({ x: 0, y: 0 });
  const [selectedWord, setSelectedWord] = useState<WordInfo | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);

  // Load custom dictionary on mount
  useEffect(() => {
    loadCustomDictionary();
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Handle right-click context menu
  const handleContextMenu = useCallback((e: MouseEvent) => {
    if (!enabled || !editor) return;

    const target = e.target as HTMLElement;
    const editorElement = document.querySelector('.ProseMirror');
    
    if (!editorElement?.contains(target)) return;

    // Get the word under cursor
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    let word = '';
    let wordStart = 0;
    let wordEnd = 0;

    // If there's a selection, use it
    if (!selection.isCollapsed) {
      word = selection.toString().trim();
      wordStart = range.startOffset;
      wordEnd = range.endOffset;
    } else {
      // Expand selection to word boundaries
      const node = range.startContainer;
      if (node.nodeType !== Node.TEXT_NODE) return;

      const text = node.textContent || '';
      const offset = range.startOffset;

      // Find word boundaries
      let start = offset;
      let end = offset;

      while (start > 0 && /[a-zA-Z']/.test(text[start - 1])) {
        start--;
      }

      while (end < text.length && /[a-zA-Z']/.test(text[end])) {
        end++;
      }

      word = text.slice(start, end);
      wordStart = start;
      wordEnd = end;
    }

    // Only show menu for misspelled words
    if (!word || word.length < 2 || !isWordMisspelledWithCustomDict(word)) {
      return;
    }

    e.preventDefault();

    // Get suggestions
    const wordSuggestions = getSpellingSuggestions(word);
    setSuggestions(wordSuggestions);
    setSelectedWord({ word, start: wordStart, end: wordEnd });
    setPosition({ x: e.clientX, y: e.clientY });
    setIsOpen(true);
  }, [editor, enabled]);

  // Attach context menu handler
  useEffect(() => {
    document.addEventListener('contextmenu', handleContextMenu);
    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [handleContextMenu]);

  // Replace word with suggestion
  const replaceWord = (suggestion: string) => {
    if (!editor || !selectedWord) return;

    const { state } = editor;
    const { selection } = state;
    
    // Escape special regex characters in the word
    const escapedWord = selectedWord.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // Use editor commands to replace
    editor.chain().focus().command(({ tr, state }) => {
      let replaced = false;
      
      // Search through the document for the word
      state.doc.descendants((node, pos) => {
        if (replaced || !node.isText || !node.text) return;
        
        const text = node.text;
        const regex = new RegExp(`\\b${escapedWord}\\b`, 'gi');
        let match;
        
        while ((match = regex.exec(text)) !== null) {
          const from = pos + match.index;
          const to = from + selectedWord.word.length;
          
          // Replace the word nearest to cursor position
          if (selection.from >= from - 5 && selection.from <= to + 5) {
            tr.replaceWith(from, to, state.schema.text(suggestion));
            replaced = true;
            return false; // Stop searching
          }
        }
      });
      
      // If no match found near cursor, try to replace any instance
      if (!replaced) {
        state.doc.descendants((node, pos) => {
          if (replaced || !node.isText || !node.text) return;
          
          const text = node.text;
          const regex = new RegExp(`\\b${escapedWord}\\b`, 'gi');
          const match = regex.exec(text);
          
          if (match) {
            const from = pos + match.index;
            const to = from + selectedWord.word.length;
            tr.replaceWith(from, to, state.schema.text(suggestion));
            replaced = true;
            return false;
          }
        });
      }
      
      return true;
    }).run();

    setIsOpen(false);
  };

  // Add word to dictionary
  const addToDictionary = () => {
    if (!selectedWord) return;
    
    addToCustomDictionary(selectedWord.word);
    saveCustomDictionary();
    setIsOpen(false);
  };

  if (!isOpen || !selectedWord) return null;

  return (
    <div
      ref={menuRef}
      className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 py-1 min-w-[200px] max-w-[280px]"
      style={{
        left: Math.min(position.x, window.innerWidth - 300),
        top: Math.min(position.y, window.innerHeight - 300),
      }}
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-slate-100">
        <div className="flex items-center gap-2 text-sm text-red-600">
          <SpellCheck size={14} />
          <span className="font-medium">Misspelled: &quot;{selectedWord.word}&quot;</span>
        </div>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 ? (
        <div className="py-1">
          <div className="px-3 py-1 text-xs text-slate-500 uppercase tracking-wide">
            Suggestions
          </div>
          {suggestions.map((suggestion, idx) => (
            <button
              key={idx}
              onClick={() => replaceWord(suggestion)}
              className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-colors flex items-center gap-2"
            >
              <span className="w-5 h-5 rounded bg-slate-100 text-slate-500 flex items-center justify-center text-xs">
                {idx + 1}
              </span>
              {suggestion}
            </button>
          ))}
        </div>
      ) : (
        <div className="px-3 py-2 text-sm text-slate-500 italic">
          No suggestions available
        </div>
      )}

      {/* Actions */}
      <div className="border-t border-slate-100 py-1">
        <button
          onClick={addToDictionary}
          className="w-full px-3 py-1.5 text-left text-sm text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2"
        >
          <Plus size={14} />
          Add to dictionary
        </button>
        <button
          onClick={() => setIsOpen(false)}
          className="w-full px-3 py-1.5 text-left text-sm text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2"
        >
          <X size={14} />
          Ignore
        </button>
      </div>
    </div>
  );
}

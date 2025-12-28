'use client';

import type { Editor } from '@tiptap/react';

import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Image as ImageIcon,
  Minus,
  Undo,
  Redo,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Quote,
  Code,
  Pilcrow,
  SpellCheck,
  ChevronDown,
  Subscript,
  Superscript,
  RemoveFormatting,
  Search,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface EditorToolbarProps {
  editor: Editor;
  onInsertSceneBreak: () => void;
}

export function EditorToolbar({ editor, onInsertSceneBreak }: EditorToolbarProps) {
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [spellcheckEnabled, setSpellcheckEnabled] = useState(true);
  const [showFontMenu, setShowFontMenu] = useState(false);
  const [showFontFamilyMenu, setShowFontFamilyMenu] = useState(false);
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [editorFont, setEditorFont] = useState('Georgia');
  const fontMenuRef = useRef<HTMLDivElement>(null);
  const fontFamilyRef = useRef<HTMLDivElement>(null);
  
  const FONTS = [
    { name: 'Georgia', family: 'Georgia, serif' },
    { name: 'Palatino', family: 'Palatino Linotype, Book Antiqua, Palatino, serif' },
    { name: 'Times', family: 'Times New Roman, Times, serif' },
    { name: 'Garamond', family: 'Garamond, serif' },
    { name: 'Baskerville', family: 'Baskerville, serif' },
    { name: 'Merriweather', family: 'Merriweather, serif' },
    { name: 'Lora', family: 'Lora, serif' },
    { name: 'Inter', family: 'Inter, sans-serif' },
    { name: 'Open Sans', family: 'Open Sans, sans-serif' },
    { name: 'Roboto', family: 'Roboto, sans-serif' },
  ];

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (fontMenuRef.current && !fontMenuRef.current.contains(e.target as Node)) {
        setShowFontMenu(false);
      }
      if (fontFamilyRef.current && !fontFamilyRef.current.contains(e.target as Node)) {
        setShowFontFamilyMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Apply font to editor
  const applyFont = (fontFamily: string, fontName: string) => {
    setEditorFont(fontName);
    const editorElement = document.querySelector('.ProseMirror');
    if (editorElement) {
      (editorElement as HTMLElement).style.fontFamily = fontFamily;
    }
    setShowFontFamilyMenu(false);
  };

  // Toggle spellcheck on editor
  const toggleSpellcheck = () => {
    const newState = !spellcheckEnabled;
    setSpellcheckEnabled(newState);
    const editorElement = document.querySelector('.ProseMirror');
    if (editorElement) {
      editorElement.setAttribute('spellcheck', newState.toString());
    }
  };

  // Find and highlight text
  const handleFind = () => {
    if (!findText || !editor) return;
    // Use browser's find functionality
    (window as any).find?.(findText);
  };

  // Replace text
  const handleReplace = () => {
    if (!findText || !editor) return;
    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to);
    if (selectedText === findText) {
      editor.chain().focus().deleteSelection().insertContent(replaceText).run();
    }
  };

  // Replace all occurrences (safely using ProseMirror transactions)
  const handleReplaceAll = () => {
    if (!findText || !editor) return;
    
    const { state } = editor;
    const { tr } = state;
    let hasReplaced = false;
    
    // Iterate through all text nodes and find matches
    state.doc.descendants((node, pos) => {
      if (!node.isText || !node.text) return;
      
      let index = node.text.indexOf(findText);
      while (index !== -1) {
        const from = pos + index;
        const to = from + findText.length;
        tr.replaceWith(from, to, state.schema.text(replaceText));
        hasReplaced = true;
        // Continue searching after the replacement
        const newText = tr.doc.textBetween(pos, pos + node.nodeSize, '', '');
        index = newText.indexOf(findText, index + replaceText.length);
      }
    });
    
    if (hasReplaced) {
      editor.view.dispatch(tr);
    }
  };

  const addLink = () => {
    if (linkUrl) {
      editor.chain().focus().setLink({ href: linkUrl }).run();
      setLinkUrl('');
      setShowLinkInput(false);
    }
  };

  const removeLink = () => {
    editor.chain().focus().unsetLink().run();
  };

  const addImage = () => {
    const url = prompt('Enter image URL:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const ToolButton = ({
    onClick,
    isActive = false,
    disabled = false,
    title,
    children,
  }: {
    onClick: () => void;
    isActive?: boolean;
    disabled?: boolean;
    title: string;
    children: React.ReactNode;
  }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-1.5 rounded transition-colors ${
        isActive
          ? 'bg-slate-200 text-slate-800'
          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  );

  return (
    <div className="flex flex-col border-b border-slate-200 bg-white flex-shrink-0">
      {/* Main Toolbar */}
      <div className="flex items-center gap-0.5 px-4 py-2 flex-wrap">
        {/* Undo/Redo */}
        <ToolButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo (Ctrl+Z)"
        >
          <Undo size={18} />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo (Ctrl+Y)"
        >
          <Redo size={18} />
        </ToolButton>

        <div className="w-px h-5 bg-slate-300 mx-1.5" />

        {/* Font Family Selector */}
        <div className="relative" ref={fontFamilyRef}>
          <button
            onClick={() => setShowFontFamilyMenu(!showFontFamilyMenu)}
            className="flex items-center gap-1 px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded transition-colors min-w-[100px]"
            title="Font Family"
          >
            <span style={{ fontFamily: FONTS.find(f => f.name === editorFont)?.family }}>{editorFont}</span>
            <ChevronDown size={14} />
          </button>
          {showFontFamilyMenu && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-50 min-w-[160px] max-h-64 overflow-y-auto">
              {FONTS.map((font) => (
                <button
                  key={font.name}
                  onClick={() => applyFont(font.family, font.name)}
                  className={`w-full px-3 py-2 text-sm text-left hover:bg-slate-100 ${editorFont === font.name ? 'bg-slate-50 text-teal-600' : 'text-slate-700'}`}
                  style={{ fontFamily: font.family }}
                >
                  {font.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-px h-5 bg-slate-300 mx-1.5" />

        {/* Text formatting */}
        <ToolButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          title="Bold (Ctrl+B)"
        >
          <Bold size={18} />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          title="Italic (Ctrl+I)"
        >
          <Italic size={18} />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive('strike')}
          title="Strikethrough"
        >
          <Strikethrough size={18} />
        </ToolButton>

        <div className="w-px h-5 bg-slate-300 mx-1.5" />

        {/* Paragraph styles dropdown */}
        <div className="relative" ref={fontMenuRef}>
          <button
            onClick={() => setShowFontMenu(!showFontMenu)}
            className="flex items-center gap-1 px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded transition-colors"
          >
            <Pilcrow size={16} />
            <span className="hidden sm:inline">Paragraph</span>
            <ChevronDown size={14} />
          </button>
          {showFontMenu && (
            <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-50 min-w-[160px]">
              <button
                onClick={() => { editor.chain().focus().setParagraph().run(); setShowFontMenu(false); }}
                className={`w-full px-3 py-2 text-sm text-left hover:bg-slate-100 ${editor.isActive('paragraph') ? 'bg-slate-50 text-teal-600' : 'text-slate-700'}`}
              >
                Normal text
              </button>
              <button
                onClick={() => { editor.chain().focus().toggleHeading({ level: 1 }).run(); setShowFontMenu(false); }}
                className={`w-full px-3 py-2 text-sm text-left hover:bg-slate-100 font-bold ${editor.isActive('heading', { level: 1 }) ? 'bg-slate-50 text-teal-600' : 'text-slate-700'}`}
              >
                Heading 1
              </button>
              <button
                onClick={() => { editor.chain().focus().toggleHeading({ level: 2 }).run(); setShowFontMenu(false); }}
                className={`w-full px-3 py-2 text-sm text-left hover:bg-slate-100 font-semibold ${editor.isActive('heading', { level: 2 }) ? 'bg-slate-50 text-teal-600' : 'text-slate-700'}`}
              >
                Heading 2
              </button>
              <button
                onClick={() => { editor.chain().focus().toggleHeading({ level: 3 }).run(); setShowFontMenu(false); }}
                className={`w-full px-3 py-2 text-sm text-left hover:bg-slate-100 font-medium ${editor.isActive('heading', { level: 3 }) ? 'bg-slate-50 text-teal-600' : 'text-slate-700'}`}
              >
                Heading 3
              </button>
              <div className="border-t border-slate-200 my-1" />
              <button
                onClick={() => { editor.chain().focus().toggleBlockquote().run(); setShowFontMenu(false); }}
                className={`w-full px-3 py-2 text-sm text-left hover:bg-slate-100 italic ${editor.isActive('blockquote') ? 'bg-slate-50 text-teal-600' : 'text-slate-700'}`}
              >
                Block Quote
              </button>
              <button
                onClick={() => { editor.chain().focus().toggleCodeBlock().run(); setShowFontMenu(false); }}
                className={`w-full px-3 py-2 text-sm text-left hover:bg-slate-100 font-mono ${editor.isActive('codeBlock') ? 'bg-slate-50 text-teal-600' : 'text-slate-700'}`}
              >
                Code Block
              </button>
            </div>
          )}
        </div>

        <div className="w-px h-5 bg-slate-300 mx-1.5" />

        {/* Lists */}
        <ToolButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          title="Bullet List"
        >
          <List size={18} />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          title="Numbered List"
        >
          <ListOrdered size={18} />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive('blockquote')}
          title="Block Quote"
        >
          <Quote size={18} />
        </ToolButton>

        <div className="w-px h-5 bg-slate-300 mx-1.5" />

        {/* Links & Images */}
        {showLinkInput ? (
          <div className="flex items-center gap-2">
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              className="px-2 py-1 text-sm border border-slate-300 rounded focus:border-teal-500 focus:outline-none"
              onKeyDown={(e) => e.key === 'Enter' && addLink()}
              autoFocus
            />
            <button
              onClick={addLink}
              className="px-2 py-1 text-sm bg-teal-500 text-white rounded hover:bg-teal-600"
            >
              Add
            </button>
            <button
              onClick={() => setShowLinkInput(false)}
              className="px-2 py-1 text-sm text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
          </div>
        ) : (
          <ToolButton
            onClick={() =>
              editor.isActive('link') ? removeLink() : setShowLinkInput(true)
            }
            isActive={editor.isActive('link')}
            title="Add link (Ctrl+K)"
          >
            <LinkIcon size={18} />
          </ToolButton>
        )}

        <ToolButton onClick={addImage} title="Add image">
          <ImageIcon size={18} />
        </ToolButton>

        <div className="w-px h-5 bg-slate-300 mx-1.5" />

        {/* Scene break */}
        <ToolButton onClick={onInsertSceneBreak} title="Insert scene break (Ctrl+Shift+8)">
          <Minus size={18} />
        </ToolButton>

        <div className="w-px h-5 bg-slate-300 mx-1.5" />

        {/* Advanced Tools */}
        <ToolButton
          onClick={() => setShowFindReplace(!showFindReplace)}
          isActive={showFindReplace}
          title="Find & Replace (Ctrl+H)"
        >
          <Search size={18} />
        </ToolButton>
        <ToolButton
          onClick={toggleSpellcheck}
          isActive={spellcheckEnabled}
          title={spellcheckEnabled ? 'Disable Spellcheck' : 'Enable Spellcheck'}
        >
          <SpellCheck size={18} />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          title="Clear Formatting"
        >
          <RemoveFormatting size={18} />
        </ToolButton>
      </div>

      {/* Find & Replace Bar */}
      {showFindReplace && (
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 border-t border-slate-200">
          <div className="flex items-center gap-2 flex-1">
            <input
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Find..."
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none w-40"
              onKeyDown={(e) => e.key === 'Enter' && handleFind()}
            />
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replace with..."
              className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:border-teal-500 focus:outline-none w-40"
            />
            <button
              onClick={handleFind}
              className="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Find
            </button>
            <button
              onClick={handleReplace}
              className="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Replace
            </button>
            <button
              onClick={handleReplaceAll}
              className="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Replace All
            </button>
          </div>
          <button
            onClick={() => setShowFindReplace(false)}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded transition-colors"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

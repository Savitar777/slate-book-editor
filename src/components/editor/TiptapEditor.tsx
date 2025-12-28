'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import { Node } from '@tiptap/core';
import { Bookmark, MessageSquare, ChevronRight, Users } from 'lucide-react';
import type { Chapter } from '@/domain/types';
import { blockDocToTiptap } from '@/serializers/block-to-tiptap';
import { tiptapToBlockDoc } from '@/serializers/tiptap-to-block';
import { EditorToolbar } from './EditorToolbar';
import { SpellcheckContextMenu } from './SpellcheckContextMenu';
import { StoryElementsContextMenu } from './StoryElementsContextMenu';
import { useSettings } from '@/context/SettingsContext';

// Custom Scene Break node
const SceneBreak = Node.create({
  name: 'sceneBreak',
  group: 'block',
  atom: true,

  parseHTML() {
    return [{ tag: 'div[data-scene-break]' }];
  },

  renderHTML() {
    return ['div', { 'data-scene-break': '', class: 'scene-break' }, '* * *'];
  },

  addKeyboardShortcuts() {
    return {
      'Mod-Shift-8': () => this.editor.commands.insertContent({ type: 'sceneBreak' }),
    };
  },
});

interface TiptapEditorProps {
  chapter: Chapter;
  onUpdate: (chapter: Chapter) => void;
  onWordCountChange?: (count: number) => void;
  onCharacterCountChange?: (count: number) => void;
  onContentChange?: (html: string) => void;
  onSaveStateChange?: (isSaving: boolean) => void;
}

export function TiptapEditor({ chapter, onUpdate, onWordCountChange, onCharacterCountChange, onContentChange, onSaveStateChange }: TiptapEditorProps) {
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitializing = useRef(true);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(chapter.title);
  const [subtitle, setSubtitle] = useState(chapter.subtitle || '');
  const [showSubtitle, setShowSubtitle] = useState(!!chapter.subtitle);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [showDialogueMenu, setShowDialogueMenu] = useState(false);
  const [showStoryElements, setShowStoryElements] = useState(false);
  const [storyElementsPosition, setStoryElementsPosition] = useState<{ x: number; y: number } | null>(null);
  
  // Get settings from context
  const { settings } = useSettings();
  
  // Dialogue style templates
  const DIALOGUE_STYLES = [
    { id: 'standard', name: 'Standard Dialogue', format: '"{text}"', example: '"Hello," she said.' },
    { id: 'action-beat', name: 'With Action Beat', format: '"{text}" {action}', example: '"I don\'t believe it." She crossed her arms.' },
    { id: 'thought', name: 'Internal Thought', format: '{text}', example: 'Why did he say that? she wondered.' },
    { id: 'whisper', name: 'Whispered', format: '"{text}"', example: '"Be quiet," he whispered.' },
    { id: 'shouted', name: 'Shouted/Exclaimed', format: '"{text}!"', example: '"Watch out!" he shouted.' },
    { id: 'interrupted', name: 'Interrupted', format: '"{text}—"', example: '"But I thought—"' },
  ];

  // Update local title and subtitle when chapter changes
  useEffect(() => {
    setEditedTitle(chapter.title);
    setSubtitle(chapter.subtitle || '');
    setShowSubtitle(!!chapter.subtitle);
  }, [chapter.id, chapter.title, chapter.subtitle]);

  // Apply font settings from context to editor when editor is ready and settings change
  useEffect(() => {
    // Small delay to ensure editor DOM is ready
    const applySettings = () => {
      const editorElement = document.querySelector('.ProseMirror') as HTMLElement;
      if (editorElement) {
        editorElement.style.fontFamily = `${settings.editorFont}, serif`;
        editorElement.style.fontSize = `${settings.editorFontSize}px`;
        editorElement.style.lineHeight = '1.8';
        editorElement.setAttribute('spellcheck', settings.spellcheck.toString());
      }
    };
    
    // Apply immediately and also after a short delay for initial load
    applySettings();
    const timer = setTimeout(applySettings, 100);
    return () => clearTimeout(timer);
  }, [settings.editorFont, settings.editorFontSize, settings.spellcheck]);

  const handleTitleSave = () => {
    if (editedTitle.trim() && editedTitle !== chapter.title) {
      onUpdate({ ...chapter, title: editedTitle.trim() });
    }
    setIsEditingTitle(false);
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3, 4, 5, 6],
        },
      }),
      Placeholder.configure({
        placeholder: 'Begin writing your chapter...',
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-accent-500 underline',
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: true,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      SceneBreak,
    ],
    content: blockDocToTiptap(chapter.doc),
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none focus:outline-none min-h-full px-4 py-6',
        spellcheck: 'true',
      },
    },
    onCreate: ({ editor }) => {
      // Trigger initial content update when editor is created
      const html = editor.getHTML();
      const text = editor.getText();
      const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
      const charCount = text.length;
      onContentChange?.(html);
      onWordCountChange?.(wordCount);
      onCharacterCountChange?.(charCount);
    },
    onUpdate: ({ editor }) => {
      if (isInitializing.current) return;

      // Update word count and character count immediately
      const text = editor.getText();
      const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
      const charCount = text.length;
      onWordCountChange?.(wordCount);
      onCharacterCountChange?.(charCount);

      // Update HTML content for live preview
      const html = editor.getHTML();
      onContentChange?.(html);

      // Debounced save
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      // Mark as saving
      onSaveStateChange?.(true);

      saveTimeoutRef.current = setTimeout(() => {
        const tiptapJson = editor.getJSON();
        const blockDoc = tiptapToBlockDoc(tiptapJson);

        onUpdate({
          ...chapter,
          doc: blockDoc,
        });
        
        // Mark as saved
        onSaveStateChange?.(false);
      }, 500);
    },
  });

  // Update editor content when chapter changes
  useEffect(() => {
    if (editor && chapter) {
      isInitializing.current = true;
      const newContent = blockDocToTiptap(chapter.doc);
      editor.commands.setContent(newContent);
      
      // Trigger initial content update for preview
      const html = editor.getHTML();
      onContentChange?.(html);
      
      // Update word count and character count
      const text = editor.getText();
      const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
      const charCount = text.length;
      onWordCountChange?.(wordCount);
      onCharacterCountChange?.(charCount);
      
      // Small delay to prevent immediate onUpdate from triggering save
      setTimeout(() => {
        isInitializing.current = false;
      }, 100);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter.id, editor]); // Re-initialize when chapter ID or editor changes - callbacks intentionally omitted to prevent infinite loops

  // Also trigger content update when editor is first ready
  useEffect(() => {
    if (editor && !editor.isDestroyed) {
      const html = editor.getHTML();
      onContentChange?.(html);
    }
  }, [editor, onContentChange]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const insertSceneBreak = useCallback(() => {
    if (editor) {
      editor.chain().focus().insertContent({ type: 'sceneBreak' }).run();
    }
    setContextMenu(null);
  }, [editor]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  }, []);

  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
    setShowDialogueMenu(false);
    setShowStoryElements(false);
  }, []);

  const openStoryElements = useCallback(() => {
    if (contextMenu) {
      setStoryElementsPosition({ x: contextMenu.x, y: contextMenu.y });
      setShowStoryElements(true);
      setContextMenu(null);
    }
  }, [contextMenu]);

  const insertDialogue = useCallback((styleId: string) => {
    if (!editor) return;
    
    const selectedText = editor.state.doc.textBetween(
      editor.state.selection.from,
      editor.state.selection.to
    );
    
    let dialogueText = '';
    switch (styleId) {
      case 'standard':
        dialogueText = selectedText ? `"${selectedText}" ` : '"" ';
        break;
      case 'action-beat':
        dialogueText = selectedText ? `"${selectedText}" ` : '"" ';
        break;
      case 'thought':
        dialogueText = selectedText ? `*${selectedText}*` : '** ';
        break;
      case 'whisper':
        dialogueText = selectedText ? `"${selectedText}" he whispered.` : '"" he whispered.';
        break;
      case 'shouted':
        dialogueText = selectedText ? `"${selectedText}!" ` : '"!" ';
        break;
      case 'interrupted':
        dialogueText = selectedText ? `"${selectedText}—"` : '"—"';
        break;
      default:
        dialogueText = selectedText ? `"${selectedText}"` : '""';
    }
    
    if (selectedText) {
      editor.chain().focus().deleteSelection().insertContent(dialogueText).run();
    } else {
      editor.chain().focus().insertContent(dialogueText).run();
    }
    
    closeContextMenu();
  }, [editor, closeContextMenu]);

  if (!editor) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-pulse text-ink-400">Loading editor...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <EditorToolbar editor={editor} onInsertSceneBreak={insertSceneBreak} />
      <div className="flex-1 overflow-auto bg-white">
        <div className="max-w-3xl mx-auto px-8 py-8">
          {/* Chapter Title Header */}
          <div className="mb-6">
            <div className="flex items-start gap-3">
              <Bookmark size={20} className="text-teal-500 mt-1 flex-shrink-0" />
              <div className="flex-1">
                {isEditingTitle ? (
                  <input
                    type="text"
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    onBlur={handleTitleSave}
                    onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
                    className="text-2xl font-bold text-slate-800 w-full border-none outline-none bg-transparent focus:ring-0"
                    autoFocus
                  />
                ) : (
                  <h1
                    onClick={() => setIsEditingTitle(true)}
                    className="text-2xl font-bold text-slate-800 cursor-text hover:bg-slate-50 rounded px-1 -mx-1"
                  >
                    {chapter.title}
                  </h1>
                )}
                {showSubtitle ? (
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    onBlur={() => {
                      if (subtitle !== (chapter.subtitle || '')) {
                        onUpdate({ ...chapter, subtitle: subtitle || undefined });
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (subtitle !== (chapter.subtitle || '')) {
                          onUpdate({ ...chapter, subtitle: subtitle || undefined });
                        }
                        (e.target as HTMLInputElement).blur();
                      }
                    }}
                    placeholder="Enter subtitle..."
                    className="text-sm text-slate-500 mt-1 w-full border-none outline-none bg-transparent focus:ring-0"
                  />
                ) : (
                  <button
                    onClick={() => setShowSubtitle(true)}
                    className="text-sm text-slate-400 hover:text-teal-500 mt-1 transition-colors"
                  >
                    Add subtitle
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Editor Content */}
          <div onContextMenu={handleContextMenu}>
            <EditorContent editor={editor} className="min-h-full prose prose-slate max-w-none" />
          </div>
        </div>
      </div>

      {/* Right-click Context Menu - MS Word Style */}
      {contextMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={closeContextMenu} />
          <div
            className="fixed z-50 bg-white rounded-lg shadow-xl border border-slate-200 py-1.5 min-w-[220px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            {/* Cut, Copy, Paste */}
            <button
              onClick={async () => {
                if (editor) {
                  const { from, to } = editor.state.selection;
                  const selectedText = editor.state.doc.textBetween(from, to);
                  if (selectedText) {
                    await navigator.clipboard.writeText(selectedText);
                    editor.chain().focus().deleteSelection().run();
                  }
                }
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center justify-between"
            >
              <span className="flex items-center gap-3">
                <span className="w-4 text-slate-400">✂</span>
                Cut
              </span>
              <span className="text-xs text-slate-400">Ctrl+X</span>
            </button>
            <button
              onClick={async () => {
                if (editor) {
                  const { from, to } = editor.state.selection;
                  const selectedText = editor.state.doc.textBetween(from, to);
                  if (selectedText) {
                    await navigator.clipboard.writeText(selectedText);
                  }
                }
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center justify-between"
            >
              <span className="flex items-center gap-3">
                <span className="w-4 text-slate-400">📋</span>
                Copy
              </span>
              <span className="text-xs text-slate-400">Ctrl+C</span>
            </button>
            <button
              onClick={async () => {
                const text = await navigator.clipboard.readText();
                editor?.chain().focus().insertContent(text).run();
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center justify-between"
            >
              <span className="flex items-center gap-3">
                <span className="w-4 text-slate-400">📄</span>
                Paste
              </span>
              <span className="text-xs text-slate-400">Ctrl+V</span>
            </button>
            
            <div className="border-t border-slate-200 my-1.5" />
            
            {/* Formatting */}
            <div className="px-4 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Format</div>
            <button
              onClick={() => {
                editor?.chain().focus().toggleBold().run();
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center justify-between"
            >
              <span className="flex items-center gap-3">
                <span className="w-4 font-bold">B</span>
                Bold
              </span>
              <span className="text-xs text-slate-400">Ctrl+B</span>
            </button>
            <button
              onClick={() => {
                editor?.chain().focus().toggleItalic().run();
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center justify-between"
            >
              <span className="flex items-center gap-3">
                <span className="w-4 italic">I</span>
                Italic
              </span>
              <span className="text-xs text-slate-400">Ctrl+I</span>
            </button>
            <button
              onClick={() => {
                editor?.chain().focus().toggleStrike().run();
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-3"
            >
              <span className="w-4 line-through">S</span>
              Strikethrough
            </button>
            
            <div className="border-t border-slate-200 my-1.5" />
            
            {/* Paragraph Styles */}
            <div className="px-4 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Paragraph</div>
            <button
              onClick={() => {
                editor?.chain().focus().setParagraph().run();
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-3"
            >
              <span className="w-4 text-slate-400">¶</span>
              Normal Text
            </button>
            <button
              onClick={() => {
                editor?.chain().focus().setHeading({ level: 2 }).run();
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-3"
            >
              <span className="w-4 text-slate-400 font-bold text-xs">H2</span>
              Heading 2
            </button>
            <button
              onClick={() => {
                editor?.chain().focus().setHeading({ level: 3 }).run();
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-3"
            >
              <span className="w-4 text-slate-400 font-bold text-xs">H3</span>
              Heading 3
            </button>
            <button
              onClick={() => {
                editor?.chain().focus().toggleBlockquote().run();
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-3"
            >
              <span className="w-4 text-slate-400">&quot;</span>
              Block Quote
            </button>
            
            <div className="border-t border-slate-200 my-1.5" />
            
            {/* Novel Tools */}
            <div className="px-4 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Insert</div>
            
            {/* Dialogue Submenu */}
            <div className="relative">
              <button
                onClick={() => setShowDialogueMenu(!showDialogueMenu)}
                className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center justify-between"
              >
                <span className="flex items-center gap-3">
                  <MessageSquare size={14} className="text-slate-400" />
                  Dialogue
                </span>
                <ChevronRight size={14} className="text-slate-400" />
              </button>
              
              {showDialogueMenu && (
                <div className="absolute left-full top-0 ml-1 w-56 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-50">
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Dialogue Styles</div>
                  {DIALOGUE_STYLES.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => insertDialogue(style.id)}
                      className="w-full px-3 py-2 text-left hover:bg-slate-100 transition-colors"
                    >
                      <div className="text-sm text-slate-700">{style.name}</div>
                      <div className="text-xs text-slate-400 italic mt-0.5">{style.example}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <button
              onClick={insertSceneBreak}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center justify-between"
            >
              <span className="flex items-center gap-3">
                <span className="w-4 text-slate-400 text-xs">***</span>
                Scene Break
              </span>
              <span className="text-xs text-slate-400">Ctrl+Shift+8</span>
            </button>
            
            <div className="border-t border-slate-200 my-1.5" />
            
            {/* Story Elements */}
            <div className="px-4 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Story Elements</div>
            <button
              onClick={openStoryElements}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center justify-between"
            >
              <span className="flex items-center gap-3">
                <Users size={14} className="text-indigo-500" />
                Characters, Locations & Items
              </span>
              <ChevronRight size={14} className="text-slate-400" />
            </button>
            <button
              onClick={() => {
                editor?.chain().focus().setHorizontalRule().run();
                closeContextMenu();
              }}
              className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 text-left flex items-center gap-3"
            >
              <span className="w-4 text-slate-400">—</span>
              Horizontal Line
            </button>
          </div>
        </>
      )}

      {/* Spellcheck Context Menu */}
      <SpellcheckContextMenu editor={editor} enabled={settings.spellcheck} />

      {/* Story Elements Toolbox */}
      {showStoryElements && storyElementsPosition && (
        <StoryElementsContextMenu
          bookId={chapter.bookId}
          chapterId={chapter.id}
          editor={editor}
          position={storyElementsPosition}
          onClose={() => {
            setShowStoryElements(false);
            setStoryElementsPosition(null);
          }}
        />
      )}
    </div>
  );
}

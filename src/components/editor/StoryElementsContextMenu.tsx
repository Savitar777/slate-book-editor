'use client';

import { useState, useEffect } from 'react';
import { 
  Users, MapPin, Package, GitBranch, Plus, ChevronRight, Check, 
  X, Search, Building, Sword, FileText
} from 'lucide-react';
import { useStoryElementsStore } from '@/store';
import type { StoryCharacter, StoryLocation, StoryItem } from '@/domain/types';
import type { SceneCard } from '@/domain/plotting-types';
import type { Editor } from '@tiptap/react';

interface StoryElementsContextMenuProps {
  bookId: string;
  chapterId: string;
  editor: Editor;
  position: { x: number; y: number };
  onClose: () => void;
}

type TabType = 'characters' | 'locations' | 'items' | 'plotting';

export function StoryElementsContextMenu({
  bookId,
  chapterId,
  editor,
  position,
  onClose,
}: StoryElementsContextMenuProps) {
  const {
    characters,
    locations,
    items,
    chapterLinks,
    loadStoryElements,
    createCharacter,
    createLocation,
    createItem,
    linkElementToChapter,
    unlinkElementFromChapter,
    getChapterElements,
  } = useStoryElementsStore();

  const [activeTab, setActiveTab] = useState<TabType>('characters');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newElementName, setNewElementName] = useState('');
  const [plotScenes, setPlotScenes] = useState<SceneCard[]>([]);

  useEffect(() => {
    loadStoryElements(bookId);
  }, [bookId, loadStoryElements]);

  useEffect(() => {
    try {
      const storedScenes = localStorage.getItem(`slate-scenes-${bookId}`);
      if (storedScenes) {
        setPlotScenes(JSON.parse(storedScenes));
      } else {
        setPlotScenes([]);
      }
    } catch {
      setPlotScenes([]);
    }
  }, [bookId]);

  const savePlotScenes = (nextScenes: SceneCard[]) => {
    setPlotScenes(nextScenes);
    try {
      localStorage.setItem(`slate-scenes-${bookId}`, JSON.stringify(nextScenes));
    } catch {
      // ignore
    }
  };

  // Filter elements by search
  const filteredCharacters = characters.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredLocations = locations.filter((l) =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredItems = items.filter((i) =>
    i.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Check if element is linked to current chapter
  const isLinked = (type: 'character' | 'location' | 'item', id: string) => {
    return chapterLinks.some(
      (l) => l.chapterId === chapterId && l.elementType === type && l.elementId === id
    );
  };

  // Insert element mention into editor
  const insertElementMention = async (name: string, type: 'character' | 'location' | 'item', id: string) => {
    // Insert the name at cursor position
    editor.chain().focus().insertContent(name).run();
    
    // Link element to chapter for continuity
    await linkElementToChapter(bookId, chapterId, type, id);
    
    onClose();
  };

  // Toggle element link to chapter
  const toggleChapterLink = async (type: 'character' | 'location' | 'item', id: string) => {
    if (isLinked(type, id)) {
      await unlinkElementFromChapter(bookId, chapterId, type, id);
    } else {
      await linkElementToChapter(bookId, chapterId, type, id);
    }
  };

  const toggleSceneLink = (sceneId: string) => {
    const next = plotScenes.map((s) => {
      if (s.id !== sceneId) return s;
      const now = new Date().toISOString();
      const isLinkedToChapter = s.chapterId === chapterId;
      return {
        ...s,
        chapterId: isLinkedToChapter ? undefined : chapterId,
        updatedAt: now,
      };
    });
    savePlotScenes(next);
  };

  const syncChapterElementsToScene = (sceneId: string) => {
    const chapterElements = getChapterElements(chapterId);
    const chapterCharacterIds = chapterElements.characters.map((c) => c.id);
    const chapterLocationIds = chapterElements.locations.map((l) => l.id);

    const next = plotScenes.map((s) => {
      if (s.id !== sceneId) return s;
      const now = new Date().toISOString();
      const mergedCharacters = Array.from(new Set([...(s.characters || []), ...chapterCharacterIds]));
      const mergedLocations = Array.from(new Set([...(s.locations || []), ...chapterLocationIds]));
      return {
        ...s,
        characters: mergedCharacters,
        locations: mergedLocations,
        updatedAt: now,
      };
    });
    savePlotScenes(next);
  };

  // Create new element
  const handleCreateElement = async () => {
    if (!newElementName.trim()) return;
    
    let element;
    switch (activeTab) {
      case 'characters':
        element = await createCharacter(bookId, newElementName.trim());
        break;
      case 'locations':
        element = await createLocation(bookId, newElementName.trim());
        break;
      case 'items':
        element = await createItem(bookId, newElementName.trim());
        break;
    }
    
    setNewElementName('');
    setIsCreating(false);
  };

  const tabs = [
    { id: 'characters' as TabType, icon: Users, label: 'Characters', count: characters.length },
    { id: 'locations' as TabType, icon: MapPin, label: 'Locations', count: locations.length },
    { id: 'items' as TabType, icon: Package, label: 'Items', count: items.length },
    { id: 'plotting' as TabType, icon: GitBranch, label: 'Plotting', count: 0 },
  ];

  const getRoleIcon = (role: StoryCharacter['role']) => {
    switch (role) {
      case 'protagonist': return '★';
      case 'antagonist': return '☆';
      case 'supporting': return '◆';
      case 'minor': return '◇';
      default: return '·';
    }
  };

  const getLocationIcon = (type: StoryLocation['type']) => {
    switch (type) {
      case 'city': return Building;
      case 'building': return Building;
      case 'room': return Building;
      case 'outdoor': return MapPin;
      default: return MapPin;
    }
  };

  const getItemIcon = (type: StoryItem['type']) => {
    switch (type) {
      case 'weapon': return Sword;
      case 'artifact': return Package;
      case 'document': return FileText;
      default: return Package;
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      
      {/* Menu */}
      <div
        className="fixed z-50 bg-white rounded-xl shadow-2xl border border-slate-200 w-80 overflow-hidden"
        style={{ 
          left: Math.min(position.x, window.innerWidth - 340), 
          top: Math.min(position.y, window.innerHeight - 450) 
        }}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-500">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <FileText size={16} />
              Story Elements
            </h3>
            <button
              onClick={onClose}
              className="text-white/70 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSearchQuery('');
                setIsCreating(false);
              }}
              className={`flex-1 py-2.5 text-xs font-medium transition-colors flex flex-col items-center gap-1 ${
                activeTab === tab.id
                  ? 'text-indigo-600 border-b-2 border-indigo-500 bg-indigo-50/50'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        {(
          <div className="p-2 border-b border-slate-100">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeTab === 'plotting' ? 'Search scenes...' : `Search ${activeTab}...`}
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none"
              />
            </div>
          </div>
        )}

        {/* Content */}
        <div className="max-h-64 overflow-y-auto">
          {activeTab === 'characters' && (
            <div className="py-1">
              {filteredCharacters.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-sm">
                  {searchQuery ? 'No characters found' : 'No characters yet'}
                </div>
              ) : (
                filteredCharacters.map((char) => (
                  <div
                    key={char.id}
                    className="group relative"
                  >
                    <button
                      onClick={() => insertElementMention(char.name, 'character', char.id)}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-3 transition-colors"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                        style={{ backgroundColor: char.color }}
                      >
                        {char.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">
                          {char.name}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-1">
                          <span>{getRoleIcon(char.role)}</span>
                          <span className="capitalize">{char.role}</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleChapterLink('character', char.id);
                        }}
                        className={`p-1 rounded transition-colors ${
                          isLinked('character', char.id)
                            ? 'text-green-500 bg-green-50'
                            : 'text-slate-300 hover:text-slate-500'
                        }`}
                        title={isLinked('character', char.id) ? 'In this chapter' : 'Add to chapter'}
                      >
                        <Check size={14} />
                      </button>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'locations' && (
            <div className="py-1">
              {filteredLocations.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-sm">
                  {searchQuery ? 'No locations found' : 'No locations yet'}
                </div>
              ) : (
                filteredLocations.map((loc) => {
                  const LocationIcon = getLocationIcon(loc.type);
                  return (
                    <button
                      key={loc.id}
                      onClick={() => insertElementMention(loc.name, 'location', loc.id)}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-3 transition-colors"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                        style={{ backgroundColor: loc.color }}
                      >
                        <LocationIcon size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">
                          {loc.name}
                        </div>
                        <div className="text-xs text-slate-400 capitalize">
                          {loc.type}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleChapterLink('location', loc.id);
                        }}
                        className={`p-1 rounded transition-colors ${
                          isLinked('location', loc.id)
                            ? 'text-green-500 bg-green-50'
                            : 'text-slate-300 hover:text-slate-500'
                        }`}
                        title={isLinked('location', loc.id) ? 'In this chapter' : 'Add to chapter'}
                      >
                        <Check size={14} />
                      </button>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'items' && (
            <div className="py-1">
              {filteredItems.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-sm">
                  {searchQuery ? 'No items found' : 'No items yet'}
                </div>
              ) : (
                filteredItems.map((item) => {
                  const ItemIcon = getItemIcon(item.type);
                  return (
                    <button
                      key={item.id}
                      onClick={() => insertElementMention(item.name, 'item', item.id)}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 flex items-center gap-3 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
                        <ItemIcon size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-slate-400 capitalize">
                          {item.type}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleChapterLink('item', item.id);
                        }}
                        className={`p-1 rounded transition-colors ${
                          isLinked('item', item.id)
                            ? 'text-green-500 bg-green-50'
                            : 'text-slate-300 hover:text-slate-500'
                        }`}
                        title={isLinked('item', item.id) ? 'In this chapter' : 'Add to chapter'}
                      >
                        <Check size={14} />
                      </button>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'plotting' && (
            <div className="py-2">
              {plotScenes.length === 0 ? (
                <div className="py-6 text-center">
                  <GitBranch size={32} className="mx-auto text-slate-300 mb-2" />
                  <p className="text-sm text-slate-500 mb-1">No scenes yet</p>
                  <p className="text-xs text-slate-400 px-4">
                    Create scenes in the Plotting page, then come back here to link this chapter for continuity.
                  </p>
                </div>
              ) : (
                <div>
                  <div className="px-3 py-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Scenes</div>
                  {plotScenes
                    .filter((s) => (s.title || '').toLowerCase().includes(searchQuery.toLowerCase()))
                    .sort((a, b) => {
                      if (a.position?.act !== b.position?.act) return (a.position?.act || 0) - (b.position?.act || 0);
                      return (a.position?.sequence || 0) - (b.position?.sequence || 0);
                    })
                    .map((scene) => {
                      const linked = scene.chapterId === chapterId;
                      return (
                        <div key={scene.id} className="px-3 py-2 hover:bg-slate-50 transition-colors">
                          <div className="flex items-start gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-slate-700 truncate">
                                {scene.title || 'Untitled scene'}
                              </div>
                              <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                                <span>Act {scene.position?.act ?? 1}</span>
                                <span>•</span>
                                <span>#{(scene.position?.sequence ?? 0) + 1}</span>
                                <span>•</span>
                                <span>{(scene.characters || []).length} chars</span>
                                <span>•</span>
                                <span>{(scene.locations || []).length} locs</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => toggleSceneLink(scene.id)}
                                className={`px-2 py-1 text-xs rounded-md border transition-colors ${
                                  linked
                                    ? 'bg-green-50 border-green-200 text-green-700'
                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                }`}
                                title={linked ? 'Unlink from this chapter' : 'Link to this chapter'}
                              >
                                {linked ? 'Linked' : 'Link'}
                              </button>
                              <button
                                onClick={() => syncChapterElementsToScene(scene.id)}
                                className="px-2 py-1 text-xs rounded-md border border-indigo-200 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                                title="Add this chapter's linked characters/locations into the scene"
                              >
                                Sync
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                  {plotScenes.filter((s) => (s.title || '').toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                    <div className="text-center py-6 text-slate-400 text-sm">No matching scenes</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick Add Footer */}
        {activeTab !== 'plotting' && (
          <div className="border-t border-slate-200 p-2">
            {isCreating ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newElementName}
                  onChange={(e) => setNewElementName(e.target.value)}
                  placeholder={`New ${activeTab.slice(0, -1)} name...`}
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateElement();
                    if (e.key === 'Escape') setIsCreating(false);
                  }}
                />
                <button
                  onClick={handleCreateElement}
                  className="px-3 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
                >
                  <Plus size={16} />
                </button>
                <button
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsCreating(true)}
                className="w-full px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Plus size={16} />
                Add New {activeTab === 'characters' ? 'Character' : activeTab === 'locations' ? 'Location' : 'Item'}
              </button>
            )}
          </div>
        )}

        {/* Linked Elements Count */}
        <div className="px-3 py-2 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span>
            {chapterLinks.filter((l) => l.chapterId === chapterId).length} elements linked to this chapter
          </span>
          <ChevronRight size={12} />
        </div>
      </div>
    </>
  );
}

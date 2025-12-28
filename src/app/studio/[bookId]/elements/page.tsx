'use client';

import { useState, useEffect, useCallback } from 'react';
import { useBookStore } from '@/store';
import * as persistence from '@/persistence';
import type { StoryCharacter, StoryLocation, StoryItem } from '@/domain/types';
import { ConfirmModal } from '@/components/ConfirmModal';
import {
  Users,
  MapPin,
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  User,
  Crown,
  Skull,
  UserCircle,
  Ghost,
  Building,
  Home,
  Trees,
  Sparkles,
  MoreHorizontal,
  ChevronDown,
  Save,
} from 'lucide-react';

type ElementTab = 'characters' | 'locations' | 'items';
type CharacterRole = StoryCharacter['role'];
type LocationType = StoryLocation['type'];
type ItemType = StoryItem['type'];

const ROLE_ICONS: Record<CharacterRole, typeof User> = {
  protagonist: Crown,
  antagonist: Skull,
  supporting: UserCircle,
  minor: User,
  mentioned: Ghost,
};

const ROLE_COLORS: Record<CharacterRole, string> = {
  protagonist: 'bg-amber-100 text-amber-700 border-amber-200',
  antagonist: 'bg-red-100 text-red-700 border-red-200',
  supporting: 'bg-blue-100 text-blue-700 border-blue-200',
  minor: 'bg-slate-100 text-slate-700 border-slate-200',
  mentioned: 'bg-gray-100 text-gray-500 border-gray-200',
};

const LOCATION_ICONS: Record<LocationType, typeof Building> = {
  city: Building,
  building: Building,
  room: Home,
  outdoor: Trees,
  fictional: Sparkles,
  other: MapPin,
};

const CHARACTER_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e',
  '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6',
  '#a855f7', '#d946ef', '#ec4899', '#f43f5e',
];

export default function ElementsPage() {
  const { currentBook } = useBookStore();
  const [activeTab, setActiveTab] = useState<ElementTab>('characters');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Data states
  const [characters, setCharacters] = useState<StoryCharacter[]>([]);
  const [locations, setLocations] = useState<StoryLocation[]>([]);
  const [items, setItems] = useState<StoryItem[]>([]);
  
  // Modal states
  const [showCharacterModal, setShowCharacterModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<StoryCharacter | null>(null);
  const [editingLocation, setEditingLocation] = useState<StoryLocation | null>(null);
  const [editingItem, setEditingItem] = useState<StoryItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; type: 'character' | 'location' | 'item' | null; id: string | null }>({ isOpen: false, type: null, id: null });

  const loadData = useCallback(async () => {
    if (!currentBook) return;
    const [chars, locs, itms] = await Promise.all([
      persistence.getCharactersByBook(currentBook.id),
      persistence.getLocationsByBook(currentBook.id),
      persistence.getItemsByBook(currentBook.id),
    ]);
    setCharacters(chars);
    setLocations(locs);
    setItems(itms);
  }, [currentBook]);

  // Load data
  useEffect(() => {
    if (currentBook) {
      loadData();
    }
  }, [currentBook, loadData]);

  // Filter data by search
  const filteredCharacters = characters.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredLocations = locations.filter(l =>
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredItems = items.filter(i =>
    i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Character CRUD
  const handleSaveCharacter = async (character: StoryCharacter) => {
    await persistence.saveCharacter(character);
    await loadData();
    setShowCharacterModal(false);
    setEditingCharacter(null);
  };

  const handleDeleteCharacter = (id: string) => {
    setDeleteConfirm({ isOpen: true, type: 'character', id });
  };

  // Location CRUD
  const handleSaveLocation = async (location: StoryLocation) => {
    await persistence.saveLocation(location);
    await loadData();
    setShowLocationModal(false);
    setEditingLocation(null);
  };

  const handleDeleteLocation = (id: string) => {
    setDeleteConfirm({ isOpen: true, type: 'location', id });
  };

  // Item CRUD
  const handleSaveItem = async (item: StoryItem) => {
    await persistence.saveItem(item);
    await loadData();
    setShowItemModal(false);
    setEditingItem(null);
  };

  const handleDeleteItem = (id: string) => {
    setDeleteConfirm({ isOpen: true, type: 'item', id });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.id) return;
    
    switch (deleteConfirm.type) {
      case 'character':
        await persistence.deleteCharacter(deleteConfirm.id);
        break;
      case 'location':
        await persistence.deleteLocation(deleteConfirm.id);
        break;
      case 'item':
        await persistence.deleteItem(deleteConfirm.id);
        break;
    }
    await loadData();
    setDeleteConfirm({ isOpen: false, type: null, id: null });
  };

  const createNewCharacter = (): StoryCharacter => ({
    id: crypto.randomUUID(),
    bookId: currentBook?.id || '',
    name: '',
    aliases: [],
    role: 'supporting',
    description: '',
    appearance: '',
    personality: '',
    backstory: '',
    goals: '',
    relationships: [],
    notes: '',
    color: CHARACTER_COLORS[Math.floor(Math.random() * CHARACTER_COLORS.length)],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const createNewLocation = (): StoryLocation => ({
    id: crypto.randomUUID(),
    bookId: currentBook?.id || '',
    name: '',
    type: 'building',
    description: '',
    atmosphere: '',
    significance: '',
    connectedLocations: [],
    notes: '',
    color: CHARACTER_COLORS[Math.floor(Math.random() * CHARACTER_COLORS.length)],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const createNewItem = (): StoryItem => ({
    id: crypto.randomUUID(),
    bookId: currentBook?.id || '',
    name: '',
    type: 'object',
    description: '',
    significance: '',
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  return (
    <div className="h-full flex flex-col bg-canvas-50">
      {/* Header */}
      <div className="bg-white border-b border-canvas-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-semibold text-ink-800">Story Elements</h1>
            <p className="text-sm text-ink-500">Track characters, locations, and items in your story</p>
          </div>
          <button
            onClick={() => {
              if (activeTab === 'characters') {
                setEditingCharacter(createNewCharacter());
                setShowCharacterModal(true);
              } else if (activeTab === 'locations') {
                setEditingLocation(createNewLocation());
                setShowLocationModal(true);
              } else {
                setEditingItem(createNewItem());
                setShowItemModal(true);
              }
            }}
            className="flex items-center gap-2 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
          >
            <Plus size={18} />
            Add {activeTab === 'characters' ? 'Character' : activeTab === 'locations' ? 'Location' : 'Item'}
          </button>
        </div>

        {/* Tabs and Search */}
        <div className="flex items-center gap-4">
          <div className="flex bg-canvas-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('characters')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'characters' ? 'bg-white text-teal-600 shadow-sm' : 'text-ink-600 hover:text-ink-800'
              }`}
            >
              <Users size={16} />
              Characters ({characters.length})
            </button>
            <button
              onClick={() => setActiveTab('locations')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'locations' ? 'bg-white text-teal-600 shadow-sm' : 'text-ink-600 hover:text-ink-800'
              }`}
            >
              <MapPin size={16} />
              Locations ({locations.length})
            </button>
            <button
              onClick={() => setActiveTab('items')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'items' ? 'bg-white text-teal-600 shadow-sm' : 'text-ink-600 hover:text-ink-800'
              }`}
            >
              <Package size={16} />
              Items ({items.length})
            </button>
          </div>

          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-canvas-400" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none text-sm"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {activeTab === 'characters' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCharacters.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Users className="mx-auto text-canvas-300 mb-4" size={48} />
                <h3 className="text-lg font-medium text-ink-700 mb-2">No characters yet</h3>
                <p className="text-ink-500 mb-4">Start building your cast of characters</p>
                <button
                  onClick={() => {
                    setEditingCharacter(createNewCharacter());
                    setShowCharacterModal(true);
                  }}
                  className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
                >
                  Add Character
                </button>
              </div>
            ) : (
              filteredCharacters.map((character) => {
                const RoleIcon = ROLE_ICONS[character.role];
                return (
                  <div
                    key={character.id}
                    className="bg-white rounded-xl border border-canvas-200 p-4 hover:shadow-md transition-shadow cursor-pointer group"
                    onClick={() => {
                      setEditingCharacter(character);
                      setShowCharacterModal(true);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
                        style={{ backgroundColor: character.color }}
                      >
                        {character.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-ink-800 truncate">{character.name || 'Unnamed'}</h3>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${ROLE_COLORS[character.role]}`}>
                          <RoleIcon size={12} />
                          {character.role}
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCharacter(character.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-canvas-400 hover:text-red-500 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {character.description && (
                      <p className="text-sm text-ink-500 mt-3 line-clamp-2">{character.description}</p>
                    )}
                    {character.relationships.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-canvas-100">
                        <p className="text-xs text-ink-400 mb-1">Relationships:</p>
                        <div className="flex flex-wrap gap-1">
                          {character.relationships.slice(0, 3).map((rel, i) => {
                            const relChar = characters.find(c => c.id === rel.characterId);
                            return relChar ? (
                              <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 bg-canvas-100 rounded text-xs text-ink-600">
                                {relChar.name} ({rel.relationshipType})
                              </span>
                            ) : null;
                          })}
                          {character.relationships.length > 3 && (
                            <span className="text-xs text-ink-400">+{character.relationships.length - 3} more</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'locations' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLocations.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <MapPin className="mx-auto text-canvas-300 mb-4" size={48} />
                <h3 className="text-lg font-medium text-ink-700 mb-2">No locations yet</h3>
                <p className="text-ink-500 mb-4">Add the places in your story</p>
                <button
                  onClick={() => {
                    setEditingLocation(createNewLocation());
                    setShowLocationModal(true);
                  }}
                  className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
                >
                  Add Location
                </button>
              </div>
            ) : (
              filteredLocations.map((location) => {
                const LocationIcon = LOCATION_ICONS[location.type];
                return (
                  <div
                    key={location.id}
                    className="bg-white rounded-xl border border-canvas-200 p-4 hover:shadow-md transition-shadow cursor-pointer group"
                    onClick={() => {
                      setEditingLocation(location);
                      setShowLocationModal(true);
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-12 h-12 rounded-lg flex items-center justify-center text-white"
                        style={{ backgroundColor: location.color }}
                      >
                        <LocationIcon size={24} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-ink-800 truncate">{location.name || 'Unnamed'}</h3>
                        <span className="text-xs text-ink-500 capitalize">{location.type}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteLocation(location.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-canvas-400 hover:text-red-500 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {location.description && (
                      <p className="text-sm text-ink-500 mt-3 line-clamp-2">{location.description}</p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'items' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <Package className="mx-auto text-canvas-300 mb-4" size={48} />
                <h3 className="text-lg font-medium text-ink-700 mb-2">No items yet</h3>
                <p className="text-ink-500 mb-4">Track important objects in your story</p>
                <button
                  onClick={() => {
                    setEditingItem(createNewItem());
                    setShowItemModal(true);
                  }}
                  className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
                >
                  Add Item
                </button>
              </div>
            ) : (
              filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-canvas-200 p-4 hover:shadow-md transition-shadow cursor-pointer group"
                  onClick={() => {
                    setEditingItem(item);
                    setShowItemModal(true);
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-lg bg-canvas-100 flex items-center justify-center text-canvas-500">
                      <Package size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-ink-800 truncate">{item.name || 'Unnamed'}</h3>
                      <span className="text-xs text-ink-500 capitalize">{item.type}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteItem(item.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-canvas-400 hover:text-red-500 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {item.description && (
                    <p className="text-sm text-ink-500 mt-3 line-clamp-2">{item.description}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Character Modal */}
      {showCharacterModal && editingCharacter && (
        <CharacterModal
          character={editingCharacter}
          characters={characters}
          onSave={handleSaveCharacter}
          onClose={() => {
            setShowCharacterModal(false);
            setEditingCharacter(null);
          }}
        />
      )}

      {/* Location Modal */}
      {showLocationModal && editingLocation && (
        <LocationModal
          location={editingLocation}
          locations={locations}
          onSave={handleSaveLocation}
          onClose={() => {
            setShowLocationModal(false);
            setEditingLocation(null);
          }}
        />
      )}

      {/* Item Modal */}
      {showItemModal && editingItem && (
        <ItemModal
          item={editingItem}
          characters={characters}
          locations={locations}
          onSave={handleSaveItem}
          onClose={() => {
            setShowItemModal(false);
            setEditingItem(null);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        title={`Delete ${deleteConfirm.type === 'character' ? 'Character' : deleteConfirm.type === 'location' ? 'Location' : 'Item'}`}
        message={`Delete this ${deleteConfirm.type}? This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ isOpen: false, type: null, id: null })}
      />
    </div>
  );
}

// Character Edit Modal
function CharacterModal({
  character,
  characters,
  onSave,
  onClose,
}: {
  character: StoryCharacter;
  characters: StoryCharacter[];
  onSave: (character: StoryCharacter) => void;
  onClose: () => void;
}) {
  const [data, setData] = useState(character);

  const update = (field: keyof StoryCharacter, value: any) => {
    setData(prev => ({ ...prev, [field]: value, updatedAt: new Date().toISOString() }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-canvas-200">
          <h2 className="text-lg font-semibold text-ink-800">
            {character.name ? 'Edit Character' : 'New Character'}
          </h2>
          <button onClick={onClose} className="p-1 text-canvas-400 hover:text-ink-600">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Name *</label>
              <input
                type="text"
                value={data.name}
                onChange={(e) => update('name', e.target.value)}
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none"
                placeholder="Character name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Role</label>
              <select
                value={data.role}
                onChange={(e) => update('role', e.target.value)}
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none"
              >
                <option value="protagonist">Protagonist</option>
                <option value="antagonist">Antagonist</option>
                <option value="supporting">Supporting</option>
                <option value="minor">Minor</option>
                <option value="mentioned">Mentioned</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Color</label>
            <div className="flex gap-2 flex-wrap">
              {CHARACTER_COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => update('color', color)}
                  className={`w-8 h-8 rounded-full transition-transform ${data.color === color ? 'scale-125 ring-2 ring-offset-2 ring-teal-500' : 'hover:scale-110'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Description</label>
            <textarea
              value={data.description}
              onChange={(e) => update('description', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="Brief description of the character"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Appearance</label>
            <textarea
              value={data.appearance}
              onChange={(e) => update('appearance', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="Physical appearance, clothing style, etc."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Personality</label>
            <textarea
              value={data.personality}
              onChange={(e) => update('personality', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="Personality traits, habits, quirks"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Backstory</label>
            <textarea
              value={data.backstory}
              onChange={(e) => update('backstory', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={3}
              placeholder="Character's history and background"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Goals & Motivations</label>
            <textarea
              value={data.goals}
              onChange={(e) => update('goals', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="What drives this character?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Notes</label>
            <textarea
              value={data.notes}
              onChange={(e) => update('notes', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="Additional notes"
            />
          </div>

          {/* Relationships */}
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-2">Relationships</label>
            <div className="space-y-2">
              {data.relationships.map((rel, index) => {
                const relatedChar = characters.find(c => c.id === rel.characterId);
                return (
                  <div key={index} className="flex items-center gap-2 bg-canvas-50 p-2 rounded-lg">
                    <select
                      value={rel.characterId}
                      onChange={(e) => {
                        const newRels = [...data.relationships];
                        newRels[index] = { ...newRels[index], characterId: e.target.value };
                        update('relationships', newRels);
                      }}
                      className="flex-1 px-2 py-1 text-sm border border-canvas-300 rounded focus:border-teal-500 focus:outline-none"
                    >
                      <option value="">Select character...</option>
                      {characters.filter(c => c.id !== data.id).map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <select
                      value={rel.relationshipType}
                      onChange={(e) => {
                        const newRels = [...data.relationships];
                        newRels[index] = { ...newRels[index], relationshipType: e.target.value };
                        update('relationships', newRels);
                      }}
                      className="w-32 px-2 py-1 text-sm border border-canvas-300 rounded focus:border-teal-500 focus:outline-none"
                    >
                      <option value="friend">Friend</option>
                      <option value="enemy">Enemy</option>
                      <option value="family">Family</option>
                      <option value="lover">Lover</option>
                      <option value="colleague">Colleague</option>
                      <option value="rival">Rival</option>
                      <option value="mentor">Mentor</option>
                      <option value="student">Student</option>
                      <option value="other">Other</option>
                    </select>
                    <input
                      type="text"
                      value={rel.description}
                      onChange={(e) => {
                        const newRels = [...data.relationships];
                        newRels[index] = { ...newRels[index], description: e.target.value };
                        update('relationships', newRels);
                      }}
                      placeholder="Details..."
                      className="flex-1 px-2 py-1 text-sm border border-canvas-300 rounded focus:border-teal-500 focus:outline-none"
                    />
                    <button
                      onClick={() => {
                        const newRels = data.relationships.filter((_, i) => i !== index);
                        update('relationships', newRels);
                      }}
                      className="p-1 text-canvas-400 hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
              <button
                onClick={() => {
                  update('relationships', [...data.relationships, { characterId: '', relationshipType: 'friend', description: '' }]);
                }}
                className="flex items-center gap-1 text-sm text-teal-600 hover:text-teal-700"
              >
                <Plus size={14} />
                Add Relationship
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-canvas-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-ink-600 hover:bg-canvas-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(data)}
            disabled={!data.name.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors disabled:opacity-50"
          >
            <Save size={16} />
            Save Character
          </button>
        </div>
      </div>
    </div>
  );
}

// Location Edit Modal
function LocationModal({
  location,
  locations,
  onSave,
  onClose,
}: {
  location: StoryLocation;
  locations: StoryLocation[];
  onSave: (location: StoryLocation) => void;
  onClose: () => void;
}) {
  const [data, setData] = useState(location);

  const update = (field: keyof StoryLocation, value: any) => {
    setData(prev => ({ ...prev, [field]: value, updatedAt: new Date().toISOString() }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-canvas-200">
          <h2 className="text-lg font-semibold text-ink-800">
            {location.name ? 'Edit Location' : 'New Location'}
          </h2>
          <button onClick={onClose} className="p-1 text-canvas-400 hover:text-ink-600">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Name *</label>
              <input
                type="text"
                value={data.name}
                onChange={(e) => update('name', e.target.value)}
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none"
                placeholder="Location name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Type</label>
              <select
                value={data.type}
                onChange={(e) => update('type', e.target.value)}
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none"
              >
                <option value="city">City</option>
                <option value="building">Building</option>
                <option value="room">Room</option>
                <option value="outdoor">Outdoor</option>
                <option value="fictional">Fictional</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Color</label>
            <div className="flex gap-2 flex-wrap">
              {CHARACTER_COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => update('color', color)}
                  className={`w-8 h-8 rounded-full transition-transform ${data.color === color ? 'scale-125 ring-2 ring-offset-2 ring-teal-500' : 'hover:scale-110'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Description</label>
            <textarea
              value={data.description}
              onChange={(e) => update('description', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={3}
              placeholder="Describe this location"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Atmosphere</label>
            <textarea
              value={data.atmosphere}
              onChange={(e) => update('atmosphere', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="The mood and feeling of this place"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Significance</label>
            <textarea
              value={data.significance}
              onChange={(e) => update('significance', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="Why is this location important to the story?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Notes</label>
            <textarea
              value={data.notes}
              onChange={(e) => update('notes', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="Additional notes"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-canvas-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-ink-600 hover:bg-canvas-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(data)}
            disabled={!data.name.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors disabled:opacity-50"
          >
            <Save size={16} />
            Save Location
          </button>
        </div>
      </div>
    </div>
  );
}

// Item Edit Modal
function ItemModal({
  item,
  characters,
  locations,
  onSave,
  onClose,
}: {
  item: StoryItem;
  characters: StoryCharacter[];
  locations: StoryLocation[];
  onSave: (item: StoryItem) => void;
  onClose: () => void;
}) {
  const [data, setData] = useState(item);

  const update = (field: keyof StoryItem, value: any) => {
    setData(prev => ({ ...prev, [field]: value, updatedAt: new Date().toISOString() }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-canvas-200">
          <h2 className="text-lg font-semibold text-ink-800">
            {item.name ? 'Edit Item' : 'New Item'}
          </h2>
          <button onClick={onClose} className="p-1 text-canvas-400 hover:text-ink-600">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Name *</label>
              <input
                type="text"
                value={data.name}
                onChange={(e) => update('name', e.target.value)}
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none"
                placeholder="Item name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Type</label>
              <select
                value={data.type}
                onChange={(e) => update('type', e.target.value)}
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none"
              >
                <option value="object">Object</option>
                <option value="weapon">Weapon</option>
                <option value="artifact">Artifact</option>
                <option value="document">Document</option>
                <option value="vehicle">Vehicle</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Current Owner</label>
              <select
                value={data.currentOwner || ''}
                onChange={(e) => update('currentOwner', e.target.value || undefined)}
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none"
              >
                <option value="">None</option>
                {characters.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Current Location</label>
              <select
                value={data.currentLocation || ''}
                onChange={(e) => update('currentLocation', e.target.value || undefined)}
                className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none"
              >
                <option value="">None</option>
                {locations.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Description</label>
            <textarea
              value={data.description}
              onChange={(e) => update('description', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={3}
              placeholder="Describe this item"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Significance</label>
            <textarea
              value={data.significance}
              onChange={(e) => update('significance', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="Why is this item important to the story?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">Notes</label>
            <textarea
              value={data.notes}
              onChange={(e) => update('notes', e.target.value)}
              className="w-full px-3 py-2 border border-canvas-300 rounded-lg focus:border-teal-500 focus:outline-none resize-none"
              rows={2}
              placeholder="Additional notes"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-canvas-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-ink-600 hover:bg-canvas-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(data)}
            disabled={!data.name.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors disabled:opacity-50"
          >
            <Save size={16} />
            Save Item
          </button>
        </div>
      </div>
    </div>
  );
}

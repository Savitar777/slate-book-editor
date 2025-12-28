'use client';

import { useState, useCallback } from 'react';
import { 
  Plus, 
  Layout, 
  List, 
  Grid3X3,
  ChevronDown,
  Palette,
  Eye,
  EyeOff,
  Sparkles,
  BookOpen,
  Edit2
} from 'lucide-react';
import type { 
  SceneCard as SceneCardType, 
  Plotline, 
  TimelineSettings,
  SceneStatus 
} from '@/domain/plotting-types';
import { 
  STATUS_COLORS
} from '@/domain/plotting-types';
import { SceneCard } from './SceneCard';

interface PlotBoardProps {
  scenes: SceneCardType[];
  plotlines: Plotline[];
  settings: TimelineSettings;
  onSettingsChange: (settings: TimelineSettings) => void;
  onSceneAdd: (act: number) => void;
  onSceneEdit: (scene: SceneCardType) => void;
  onSceneDelete: (sceneId: string) => void;
  onSceneDuplicate: (scene: SceneCardType) => void;
  onSceneLinkToChapter: (sceneId: string) => void;
  onSceneMove: (sceneId: string, newAct: number, newSequence: number) => void;
  onPlotlineAdd: () => void;
  onPlotlineEdit?: (plotline: Plotline) => void;
  onOpenTemplates?: () => void;
}

export function PlotBoard({
  scenes,
  plotlines,
  settings,
  onSettingsChange,
  onSceneAdd,
  onSceneEdit,
  onSceneDelete,
  onSceneDuplicate,
  onSceneLinkToChapter,
  onSceneMove,
  onPlotlineAdd,
  onPlotlineEdit,
  onOpenTemplates,
}: PlotBoardProps) {
  const [draggedScene, setDraggedScene] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ act: number; index: number } | null>(null);
  const [showViewMenu, setShowViewMenu] = useState(false);

  // Group scenes by act or plotline based on settings
  const groupedScenes = useCallback(() => {
    if (settings.groupBy === 'act') {
      const acts: Record<number, SceneCardType[]> = { 1: [], 2: [], 3: [] };
      scenes.forEach(scene => {
        const act = scene.position.act;
        if (!acts[act]) acts[act] = [];
        acts[act].push(scene);
      });
      // Sort by sequence within each act
      Object.keys(acts).forEach(act => {
        acts[Number(act)].sort((a, b) => a.position.sequence - b.position.sequence);
      });
      return acts;
    } else if (settings.groupBy === 'plotline') {
      const byPlotline: Record<string, SceneCardType[]> = { unassigned: [] };
      plotlines.forEach(p => { byPlotline[p.id] = []; });
      scenes.forEach(scene => {
        const key = scene.plotlineId || 'unassigned';
        if (!byPlotline[key]) byPlotline[key] = [];
        byPlotline[key].push(scene);
      });
      Object.keys(byPlotline).forEach(key => {
        byPlotline[key].sort((a, b) => a.position.sequence - b.position.sequence);
      });
      return byPlotline;
    } else if (settings.groupBy === 'status') {
      const byStatus: Record<SceneStatus, SceneCardType[]> = {
        idea: [], outlined: [], drafting: [], revised: [], complete: []
      };
      scenes.forEach(scene => {
        byStatus[scene.status].push(scene);
      });
      Object.keys(byStatus).forEach(key => {
        byStatus[key as SceneStatus].sort((a, b) => a.position.sequence - b.position.sequence);
      });
      return byStatus;
    }
    return { all: [...scenes].sort((a, b) => a.position.sequence - b.position.sequence) };
  }, [scenes, plotlines, settings.groupBy]);

  const groups = groupedScenes();

  const getPlotlineColor = (plotlineId?: string) => {
    if (!plotlineId) return '#94a3b8';
    const plotline = plotlines.find(p => p.id === plotlineId);
    return plotline?.color || '#94a3b8';
  };

  const getGroupTitle = (key: string) => {
    if (settings.groupBy === 'act') {
      return `Act ${key}`;
    } else if (settings.groupBy === 'plotline') {
      if (key === 'unassigned') return 'Unassigned';
      const plotline = plotlines.find(p => p.id === key);
      return plotline?.name || key;
    } else if (settings.groupBy === 'status') {
      return key.charAt(0).toUpperCase() + key.slice(1);
    }
    return 'All Scenes';
  };

  const getGroupColor = (key: string) => {
    if (settings.groupBy === 'act') {
      const actColors = { '1': '#3b82f6', '2': '#f59e0b', '3': '#10b981' };
      return actColors[key as keyof typeof actColors] || '#94a3b8';
    } else if (settings.groupBy === 'plotline') {
      return getPlotlineColor(key === 'unassigned' ? undefined : key);
    } else if (settings.groupBy === 'status') {
      return STATUS_COLORS[key as SceneStatus] || '#94a3b8';
    }
    return '#94a3b8';
  };

  // Drag and drop handlers
  const handleDragStart = (sceneId: string) => {
    setDraggedScene(sceneId);
  };

  const handleDragEnd = () => {
    if (draggedScene && dropTarget) {
      const scene = scenes.find(s => s.id === draggedScene);
      if (scene) {
        onSceneMove(draggedScene, dropTarget.act, dropTarget.index);
      }
    }
    setDraggedScene(null);
    setDropTarget(null);
  };

  const handleDragOver = (e: React.DragEvent, act: number, index: number) => {
    e.preventDefault();
    setDropTarget({ act, index });
  };

  const handleDragLeave = () => {
    setDropTarget(null);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-slate-800">Story Board</h2>
          <span className="text-sm text-slate-500">
            {scenes.length} scene{scenes.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode */}
          <div className="relative">
            <button
              onClick={() => setShowViewMenu(!showViewMenu)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              {settings.viewMode === 'board' && <Layout size={16} />}
              {settings.viewMode === 'timeline' && <List size={16} />}
              {settings.viewMode === 'grid' && <Grid3X3 size={16} />}
              <span className="capitalize">{settings.viewMode}</span>
              <ChevronDown size={14} />
            </button>

            {showViewMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowViewMenu(false)} />
                <div className="absolute right-0 top-full mt-1 z-20 bg-white rounded-lg shadow-lg border border-slate-200 py-1 min-w-[160px]">
                  <button
                    onClick={() => { onSettingsChange({ ...settings, viewMode: 'board' }); setShowViewMenu(false); }}
                    className={`w-full px-3 py-2 text-left text-sm flex items-center gap-2 ${settings.viewMode === 'board' ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    <Layout size={16} /> Board View
                  </button>
                  <button
                    onClick={() => { onSettingsChange({ ...settings, viewMode: 'timeline' }); setShowViewMenu(false); }}
                    className={`w-full px-3 py-2 text-left text-sm flex items-center gap-2 ${settings.viewMode === 'timeline' ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    <List size={16} /> Timeline View
                  </button>
                  <button
                    onClick={() => { onSettingsChange({ ...settings, viewMode: 'grid' }); setShowViewMenu(false); }}
                    className={`w-full px-3 py-2 text-left text-sm flex items-center gap-2 ${settings.viewMode === 'grid' ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-slate-50'}`}
                  >
                    <Grid3X3 size={16} /> Grid View
                  </button>
                  <hr className="my-1 border-slate-100" />
                  <div className="px-3 py-2 text-xs text-slate-500 uppercase">Group By</div>
                  {(['act', 'plotline', 'status', 'none'] as const).map(groupBy => (
                    <button
                      key={groupBy}
                      onClick={() => { onSettingsChange({ ...settings, groupBy }); setShowViewMenu(false); }}
                      className={`w-full px-3 py-1.5 text-left text-sm ${settings.groupBy === groupBy ? 'bg-teal-50 text-teal-700' : 'text-slate-700 hover:bg-slate-50'}`}
                    >
                      {groupBy === 'none' ? 'No Grouping' : groupBy.charAt(0).toUpperCase() + groupBy.slice(1)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Toggle completed */}
          <button
            onClick={() => onSettingsChange({ ...settings, showCompleted: !settings.showCompleted })}
            className={`p-2 rounded-lg ${settings.showCompleted ? 'text-slate-600 hover:bg-slate-100' : 'text-slate-400 bg-slate-100'}`}
            title={settings.showCompleted ? 'Hide completed' : 'Show completed'}
          >
            {settings.showCompleted ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>

          {/* Add Plotline */}
          <button
            onClick={onPlotlineAdd}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            <Palette size={16} />
            <span>Plotline</span>
          </button>

          {/* Add Scene */}
          <button
            onClick={() => onSceneAdd(1)}
            className="flex items-center gap-1 px-3 py-1.5 text-sm bg-teal-500 text-white rounded-lg hover:bg-teal-600"
          >
            <Plus size={16} />
            <span>Scene</span>
          </button>
        </div>
      </div>

      {/* Plotlines Legend */}
      {plotlines.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 border-b border-slate-200 overflow-x-auto">
          <span className="text-xs text-slate-500 uppercase font-medium">Plotlines:</span>
          {plotlines.map(plotline => (
            <button
              key={plotline.id}
              onClick={() => onPlotlineEdit?.(plotline)}
              className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium hover:opacity-80 transition-opacity group"
              style={{ backgroundColor: `${plotline.color}20`, color: plotline.color }}
            >
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: plotline.color }} />
              {plotline.name}
              <Edit2 size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          ))}
        </div>
      )}

      {/* Board Content */}
      <div className="flex-1 overflow-auto p-4">
        {/* Empty State */}
        {scenes.length === 0 && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 mx-auto mb-4 bg-teal-100 rounded-full flex items-center justify-center">
                <Sparkles className="text-teal-500" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">
                Start Planning Your Story
              </h3>
              <p className="text-slate-500 mb-6">
                Create scene cards to outline your narrative, or apply a plot template to get started with a proven story structure.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => onSceneAdd(1)}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
                >
                  <Plus size={18} />
                  Add First Scene
                </button>
                {onOpenTemplates && (
                  <button
                    onClick={onOpenTemplates}
                    className="flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <BookOpen size={18} />
                    Use Template
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {scenes.length > 0 && settings.viewMode === 'board' && (
          <div className="flex gap-4 min-h-full">
            {Object.entries(groups).map(([key, groupScenes]) => {
              const filteredScenes = settings.showCompleted 
                ? groupScenes 
                : groupScenes.filter(s => s.status !== 'complete');

              return (
                <div
                  key={key}
                  className="flex-1 min-w-[280px] max-w-[350px] flex flex-col"
                >
                  {/* Column Header */}
                  <div 
                    className="flex items-center justify-between px-3 py-2 rounded-t-lg mb-2"
                    style={{ backgroundColor: `${getGroupColor(key)}15` }}
                  >
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: getGroupColor(key) }} 
                      />
                      <h3 className="font-medium text-slate-700">
                        {getGroupTitle(key)}
                      </h3>
                      <span className="text-xs text-slate-500">
                        ({filteredScenes.length})
                      </span>
                    </div>
                    <button
                      onClick={() => onSceneAdd(Number(key) || 1)}
                      className="p-1 text-slate-400 hover:text-slate-600 hover:bg-white/50 rounded"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  {/* Cards */}
                  <div 
                    className="flex-1 space-y-2 min-h-[200px] p-2 bg-slate-50 rounded-lg"
                    onDragOver={(e) => handleDragOver(e, Number(key) || 1, filteredScenes.length)}
                    onDragLeave={handleDragLeave}
                  >
                    {filteredScenes.map((scene, index) => (
                      <div
                        key={scene.id}
                        draggable
                        onDragStart={() => handleDragStart(scene.id)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => handleDragOver(e, Number(key) || 1, index)}
                        className={`${dropTarget?.act === (Number(key) || 1) && dropTarget?.index === index ? 'opacity-50' : ''}`}
                      >
                        <SceneCard
                          scene={scene}
                          plotlineColor={getPlotlineColor(scene.plotlineId)}
                          isDragging={draggedScene === scene.id}
                          onEdit={onSceneEdit}
                          onDelete={onSceneDelete}
                          onDuplicate={onSceneDuplicate}
                          onLinkToChapter={onSceneLinkToChapter}
                          dragHandleProps={{}}
                        />
                      </div>
                    ))}

                    {filteredScenes.length === 0 && (
                      <div className="flex items-center justify-center h-32 text-slate-400 text-sm">
                        No scenes yet
                      </div>
                    )}

                    {/* Drop indicator */}
                    {dropTarget?.act === (Number(key) || 1) && (
                      <div className="h-1 bg-teal-500 rounded-full" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {scenes.length > 0 && settings.viewMode === 'timeline' && (
          <TimelineView
            scenes={scenes}
            plotlines={plotlines}
            settings={settings}
            onSceneEdit={onSceneEdit}
            onSceneDelete={onSceneDelete}
            onSceneDuplicate={onSceneDuplicate}
            onSceneLinkToChapter={onSceneLinkToChapter}
            getPlotlineColor={getPlotlineColor}
          />
        )}

        {scenes.length > 0 && settings.viewMode === 'grid' && (
          <GridView
            scenes={scenes}
            plotlines={plotlines}
            settings={settings}
            onSceneEdit={onSceneEdit}
            onSceneDelete={onSceneDelete}
            onSceneDuplicate={onSceneDuplicate}
            onSceneLinkToChapter={onSceneLinkToChapter}
            getPlotlineColor={getPlotlineColor}
          />
        )}
      </div>
    </div>
  );
}

// Timeline View Component
function TimelineView({
  scenes,
  plotlines,
  settings,
  onSceneEdit,
  onSceneDelete,
  onSceneDuplicate,
  onSceneLinkToChapter,
  getPlotlineColor,
}: {
  scenes: SceneCardType[];
  plotlines: Plotline[];
  settings: TimelineSettings;
  onSceneEdit: (scene: SceneCardType) => void;
  onSceneDelete: (sceneId: string) => void;
  onSceneDuplicate: (scene: SceneCardType) => void;
  onSceneLinkToChapter: (sceneId: string) => void;
  getPlotlineColor: (id?: string) => string;
}) {
  const sortedScenes = [...scenes].sort((a, b) => {
    if (a.position.act !== b.position.act) return a.position.act - b.position.act;
    return a.position.sequence - b.position.sequence;
  });

  const filteredScenes = settings.showCompleted 
    ? sortedScenes 
    : sortedScenes.filter(s => s.status !== 'complete');

  return (
    <div className="space-y-2">
      {/* Timeline header */}
      <div className="flex items-center gap-4 mb-4 sticky top-0 bg-canvas-50 py-2 z-10">
        <div className="flex-1 flex items-center gap-1">
          {[0, 25, 50, 75, 100].map(pct => (
            <div key={pct} className="flex-1 text-center">
              <div className="text-xs text-slate-400">{pct}%</div>
              <div className="h-px bg-slate-200 mt-1" />
            </div>
          ))}
        </div>
      </div>

      {/* Scene items */}
      {filteredScenes.map((scene, index) => {
        const percentage = (index / Math.max(filteredScenes.length - 1, 1)) * 100;
        
        return (
          <div
            key={scene.id}
            className="flex items-start gap-4"
            style={{ marginLeft: `${Math.min(percentage * 0.6, 60)}%` }}
          >
            <div 
              className="w-3 h-3 rounded-full mt-2 flex-shrink-0"
              style={{ backgroundColor: getPlotlineColor(scene.plotlineId) }}
            />
            <div className="flex-1 max-w-md">
              <SceneCard
                scene={scene}
                plotlineColor={getPlotlineColor(scene.plotlineId)}
                onEdit={onSceneEdit}
                onDelete={onSceneDelete}
                onDuplicate={onSceneDuplicate}
                onLinkToChapter={onSceneLinkToChapter}
                dragHandleProps={{}}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Grid View Component
function GridView({
  scenes,
  plotlines,
  settings,
  onSceneEdit,
  onSceneDelete,
  onSceneDuplicate,
  onSceneLinkToChapter,
  getPlotlineColor,
}: {
  scenes: SceneCardType[];
  plotlines: Plotline[];
  settings: TimelineSettings;
  onSceneEdit: (scene: SceneCardType) => void;
  onSceneDelete: (sceneId: string) => void;
  onSceneDuplicate: (scene: SceneCardType) => void;
  onSceneLinkToChapter: (sceneId: string) => void;
  getPlotlineColor: (id?: string) => string;
}) {
  const filteredScenes = settings.showCompleted 
    ? scenes 
    : scenes.filter(s => s.status !== 'complete');

  const sortedScenes = [...filteredScenes].sort((a, b) => {
    if (a.position.act !== b.position.act) return a.position.act - b.position.act;
    return a.position.sequence - b.position.sequence;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {sortedScenes.map(scene => (
        <SceneCard
          key={scene.id}
          scene={scene}
          plotlineColor={getPlotlineColor(scene.plotlineId)}
          onEdit={onSceneEdit}
          onDelete={onSceneDelete}
          onDuplicate={onSceneDuplicate}
          onLinkToChapter={onSceneLinkToChapter}
          dragHandleProps={{}}
        />
      ))}
    </div>
  );
}

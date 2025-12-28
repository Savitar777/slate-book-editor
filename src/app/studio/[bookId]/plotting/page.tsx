'use client';

import { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  FileText
} from 'lucide-react';
import { useBookStore } from '@/store';
import { PlotBoard } from '@/components/plotting/PlotBoard';
import { SceneEditor } from '@/components/plotting/SceneEditor';
import { TemplateSelector } from '@/components/plotting/TemplateSelector';
import { PlotlineEditor } from '@/components/plotting/PlotlineEditor';
import type { 
  SceneCard, 
  Plotline, 
  TimelineSettings,
  PlotTemplate,
  SceneTemplate,
  StoryBeat
} from '@/domain/plotting-types';
import { 
  DEFAULT_TIMELINE_SETTINGS, 
  PLOTLINE_COLORS 
} from '@/domain/plotting-types';

export default function PlottingPage() {
  const { currentBook } = useBookStore();
  
  // State for scenes, plotlines, and story beats
  const [scenes, setScenes] = useState<SceneCard[]>([]);
  const [plotlines, setPlotlines] = useState<Plotline[]>([]);
  const [storyBeats, setStoryBeats] = useState<StoryBeat[]>([]);
  const [timelineSettings, setTimelineSettings] = useState<TimelineSettings>(DEFAULT_TIMELINE_SETTINGS);
  
  // UI state
  const [editingScene, setEditingScene] = useState<SceneCard | null>(null);
  const [showSceneEditor, setShowSceneEditor] = useState(false);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [templateType, setTemplateType] = useState<'plot' | 'scene'>('plot');
  const [newSceneAct, setNewSceneAct] = useState(1);
  const [editingPlotline, setEditingPlotline] = useState<Plotline | null>(null);
  const [showPlotlineEditor, setShowPlotlineEditor] = useState(false);

  // Load data from localStorage
  useEffect(() => {
    if (!currentBook) return;

    try {
      const storedScenes = localStorage.getItem(`slate-scenes-${currentBook.id}`);
      const storedPlotlines = localStorage.getItem(`slate-plotlines-${currentBook.id}`);
      const storedBeats = localStorage.getItem(`slate-beats-${currentBook.id}`);
      const storedSettings = localStorage.getItem(`slate-timeline-settings-${currentBook.id}`);

      if (storedScenes) setScenes(JSON.parse(storedScenes));
      if (storedPlotlines) setPlotlines(JSON.parse(storedPlotlines));
      if (storedBeats) setStoryBeats(JSON.parse(storedBeats));
      if (storedSettings) setTimelineSettings({ ...DEFAULT_TIMELINE_SETTINGS, ...JSON.parse(storedSettings) });
    } catch (err) {
      console.error('Failed to load plotting data:', err);
    }
  }, [currentBook]);

  // Save data to localStorage
  useEffect(() => {
    if (!currentBook) return;

    try {
      localStorage.setItem(`slate-scenes-${currentBook.id}`, JSON.stringify(scenes));
      localStorage.setItem(`slate-plotlines-${currentBook.id}`, JSON.stringify(plotlines));
      localStorage.setItem(`slate-beats-${currentBook.id}`, JSON.stringify(storyBeats));
      localStorage.setItem(`slate-timeline-settings-${currentBook.id}`, JSON.stringify(timelineSettings));
    } catch (err) {
      console.error('Failed to save plotting data:', err);
    }
  }, [currentBook, scenes, plotlines, storyBeats, timelineSettings]);

  // Scene handlers
  const handleSceneAdd = (act: number) => {
    setNewSceneAct(act);
    setEditingScene(null);
    setShowSceneEditor(true);
  };

  const handleSceneEdit = (scene: SceneCard) => {
    setEditingScene(scene);
    setShowSceneEditor(true);
  };

  const handleSceneSave = (scene: SceneCard) => {
    scene.bookId = currentBook?.id || '';
    
    // Calculate sequence number for new scenes
    if (!editingScene) {
      const actScenes = scenes.filter(s => s.position.act === scene.position.act);
      scene.position.sequence = actScenes.length;
    }

    setScenes(prev => {
      const existing = prev.find(s => s.id === scene.id);
      if (existing) {
        return prev.map(s => s.id === scene.id ? scene : s);
      }
      return [...prev, scene];
    });
  };

  const handleSceneDelete = (sceneId: string) => {
    setScenes(prev => prev.filter(s => s.id !== sceneId));
  };

  const handleSceneDuplicate = (scene: SceneCard) => {
    const newScene: SceneCard = {
      ...scene,
      id: `scene-${Date.now()}`,
      title: `${scene.title} (Copy)`,
      position: {
        ...scene.position,
        sequence: scenes.filter(s => s.position.act === scene.position.act).length,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setScenes(prev => [...prev, newScene]);
  };

  const handleSceneMove = (sceneId: string, newAct: number, newSequence: number) => {
    setScenes(prev => {
      const scene = prev.find(s => s.id === sceneId);
      if (!scene) return prev;

      const updated = prev.map(s => {
        if (s.id === sceneId) {
          return { ...s, position: { act: newAct, sequence: newSequence } };
        }
        return s;
      });

      // Reorder sequences within the act
      const actScenes = updated
        .filter(s => s.position.act === newAct)
        .sort((a, b) => a.position.sequence - b.position.sequence);
      
      actScenes.forEach((s, idx) => {
        s.position.sequence = idx;
      });

      return updated;
    });
  };

  const handleSceneLinkToChapter = (sceneId: string) => {
    // TODO: Open chapter linking modal
    console.log('Link scene to chapter:', sceneId);
  };

  // Plotline handlers
  const handlePlotlineAdd = () => {
    setEditingPlotline(null);
    setShowPlotlineEditor(true);
  };

  const handlePlotlineEdit = (plotline: Plotline) => {
    setEditingPlotline(plotline);
    setShowPlotlineEditor(true);
  };

  const handlePlotlineSave = (plotline: Plotline) => {
    plotline.bookId = currentBook?.id || '';
    
    // Calculate order for new plotlines
    if (!editingPlotline) {
      plotline.order = plotlines.length;
    }

    setPlotlines(prev => {
      const existing = prev.find(p => p.id === plotline.id);
      if (existing) {
        return prev.map(p => p.id === plotline.id ? plotline : p);
      }
      return [...prev, plotline];
    });
  };

  const handlePlotlineDelete = (plotlineId: string) => {
    setPlotlines(prev => prev.filter(p => p.id !== plotlineId));
    // Also remove plotline reference from scenes
    setScenes(prev => prev.map(s => 
      s.plotlineId === plotlineId ? { ...s, plotlineId: undefined } : s
    ));
  };

  // Template handlers
  const handleTemplateSelect = (template: PlotTemplate | SceneTemplate) => {
    if (templateType === 'plot' && 'beats' in template) {
      // Create story beats from plot template
      const newBeats: StoryBeat[] = template.beats.map(beat => ({
        id: `beat-${Date.now()}-${beat.id}`,
        bookId: currentBook?.id || '',
        templateBeatId: beat.id,
        name: beat.name,
        description: beat.description,
        targetPercentage: beat.targetPercentage,
        isComplete: false,
        notes: beat.tips?.join('\n') || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      setStoryBeats(newBeats);

      // Optionally create scene cards for each beat
      const newScenes: SceneCard[] = template.beats.map((beat, idx) => ({
        id: `scene-${Date.now()}-${idx}`,
        bookId: currentBook?.id || '',
        title: beat.name,
        summary: beat.description,
        type: 'scene',
        status: 'idea',
        tags: [],
        characters: [],
        locations: [],
        position: {
          act: beat.act,
          sequence: idx,
        },
        notes: beat.tips?.join('\n') || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      setScenes(newScenes);
    }
  };

  const openTemplateSelector = (type: 'plot' | 'scene') => {
    setTemplateType(type);
    setShowTemplateSelector(true);
  };

  if (!currentBook) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-canvas-50">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
              <Sparkles className="text-teal-500" size={24} />
              Story Architecture
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Plan your narrative with visual timelines, scene cards, and story beats
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openTemplateSelector('plot')}
              className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <BookOpen size={18} />
              Plot Templates
            </button>
            <button
              onClick={() => openTemplateSelector('scene')}
              className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <FileText size={18} />
              Scene Templates
            </button>
          </div>
        </div>

        {/* Story Beats Progress (if using a template) */}
        {storyBeats.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600">Story Progress</span>
              <span className="text-sm text-slate-500">
                {storyBeats.filter(b => b.isComplete).length} / {storyBeats.length} beats
              </span>
            </div>
            <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="absolute inset-y-0 left-0 flex">
                {storyBeats.map((beat, idx) => (
                  <div
                    key={beat.id}
                    className={`h-full transition-colors ${
                      beat.isComplete ? 'bg-teal-500' : 'bg-slate-200'
                    }`}
                    style={{ width: `${100 / storyBeats.length}%` }}
                    title={beat.name}
                  />
                ))}
              </div>
              {/* Beat markers */}
              <div className="absolute inset-0 flex">
                {storyBeats.map((beat, idx) => (
                  <div
                    key={beat.id}
                    className="flex-1 border-r border-white/50 last:border-r-0"
                  />
                ))}
              </div>
            </div>
            <div className="flex mt-1">
              {storyBeats.filter((_, idx) => idx % Math.ceil(storyBeats.length / 5) === 0).map(beat => (
                <div
                  key={beat.id}
                  className="flex-1 text-xs text-slate-400 truncate px-1"
                  style={{ maxWidth: `${100 / Math.min(5, storyBeats.length)}%` }}
                >
                  {beat.name}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Content - Plot Board */}
      <div className="flex-1 overflow-hidden">
        <PlotBoard
          scenes={scenes}
          plotlines={plotlines}
          settings={timelineSettings}
          onSettingsChange={setTimelineSettings}
          onSceneAdd={handleSceneAdd}
          onSceneEdit={handleSceneEdit}
          onSceneDelete={handleSceneDelete}
          onSceneDuplicate={handleSceneDuplicate}
          onSceneLinkToChapter={handleSceneLinkToChapter}
          onSceneMove={handleSceneMove}
          onPlotlineAdd={handlePlotlineAdd}
          onPlotlineEdit={handlePlotlineEdit}
          onOpenTemplates={() => openTemplateSelector('plot')}
        />
      </div>

      {/* Scene Editor Modal */}
      <SceneEditor
        scene={editingScene}
        plotlines={plotlines}
        isOpen={showSceneEditor}
        defaultAct={newSceneAct}
        onClose={() => {
          setShowSceneEditor(false);
          setEditingScene(null);
        }}
        onSave={handleSceneSave}
        onDelete={handleSceneDelete}
      />

      {/* Template Selector Modal */}
      <TemplateSelector
        type={templateType}
        isOpen={showTemplateSelector}
        onClose={() => setShowTemplateSelector(false)}
        onSelect={handleTemplateSelect}
      />

      {/* Plotline Editor Modal */}
      <PlotlineEditor
        plotline={editingPlotline}
        isOpen={showPlotlineEditor}
        onClose={() => {
          setShowPlotlineEditor(false);
          setEditingPlotline(null);
        }}
        onSave={handlePlotlineSave}
        onDelete={handlePlotlineDelete}
      />
    </div>
  );
}

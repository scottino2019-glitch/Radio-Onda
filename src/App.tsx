import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Download, Monitor, Smartphone } from 'lucide-react';
import { PodcastEpisode, StudioProject, StudioSettings } from './types/podcast';
import { DEFAULT_STUDIO_PROJECT } from './utils/defaultStudioData';
import { EpisodeWorkspace } from './components/EpisodeWorkspace';
import { StudioSettingsView } from './components/StudioSettingsView';
import { RadioStudioView } from './components/RadioStudioView';
import { ExportModal } from './components/ExportModal';

const STORAGE_KEY = 'studio-onda-podcast-project-v9';

function loadSavedProject(): StudioProject {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_PROJECT;
    const parsed = JSON.parse(raw) as StudioProject;
    if (
      parsed &&
      parsed.settings &&
      Array.isArray(parsed.episodes) &&
      parsed.episodes.length > 0
    ) {
      return parsed;
    }
    return DEFAULT_STUDIO_PROJECT;
  } catch {
    return DEFAULT_STUDIO_PROJECT;
  }
}

export default function App() {
  const [project, setProject] = useState<StudioProject>(() => loadSavedProject());
  const [activeEpisodeId, setActiveEpisodeId] = useState<string>(
    () => loadSavedProject().episodes[0]?.id ?? 'ep-01'
  );
  const [workspaceTab, setWorkspaceTab] = useState<
    'episodes' | 'settings' | 'preview'
  >('preview');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [currentPlaybackSeconds, setCurrentPlaybackSeconds] = useState(0);
  const [isExportOpen, setIsExportOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      // Ignore quota exceeded
    }
  }, [project]);

  useEffect(() => {
    if (!project.episodes.some((e) => e.id === activeEpisodeId)) {
      setActiveEpisodeId(project.episodes[0]?.id ?? '');
    }
  }, [project.episodes, activeEpisodeId]);

  const handleUpdateSettings = (patch: Partial<StudioSettings>) => {
    setProject((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleUpdateEpisode = (id: string, patch: Partial<PodcastEpisode>) => {
    setProject((prev) => ({
      ...prev,
      episodes: prev.episodes.map((ep) => (ep.id === id ? { ...ep, ...patch } : ep)),
    }));
  };

  const handleAddEpisode = () => {
    const nextNum = project.episodes.length + 1;
    const newId = `ep-${Date.now()}`;
    const newEp: PodcastEpisode = {
      id: newId,
      number: `EP. ${String(nextNum).padStart(2, '0')}`,
      title: `Nuovo episodio ${nextNum}`,
      subtitle: 'Breve presentazione della puntata.',
      date: new Date().toLocaleDateString('it-IT', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      durationLabel: '00:00',
      mp3Url: '',
      coverUrl: project.episodes[0]?.coverUrl ?? '',
      storyText: 'Inserisci qui il testo editoriale o il racconto aggiuntivo della puntata.',
      notes: '• Punto di approfondimento o riferimento citato.\n• Risorsa o strumento usato in registrazione.',
      transcript: '[00:00] Conduttore: Inizio registrazione in studio.',
    };

    setProject((prev) => ({
      ...prev,
      episodes: [...prev.episodes, newEp],
    }));
    setActiveEpisodeId(newId);
  };

  const handleDuplicateEpisode = (id: string) => {
    const source = project.episodes.find((e) => e.id === id);
    if (!source) return;
    const newId = `ep-${Date.now()}`;
    const copy: PodcastEpisode = {
      ...source,
      id: newId,
      number: `EP. ${String(project.episodes.length + 1).padStart(2, '0')}`,
      title: `${source.title} (Copia)`,
    };
    setProject((prev) => ({
      ...prev,
      episodes: [...prev.episodes, copy],
    }));
    setActiveEpisodeId(newId);
  };

  const handleDeleteEpisode = (id: string) => {
    if (project.episodes.length <= 1) return;
    setProject((prev) => ({
      ...prev,
      episodes: prev.episodes.filter((ep) => ep.id !== id),
    }));
  };

  const handleMoveEpisode = (id: string, direction: 'up' | 'down') => {
    setProject((prev) => {
      const idx = prev.episodes.findIndex((e) => e.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.episodes.length) return prev;
      const next = [...prev.episodes];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return { ...prev, episodes: next };
    });
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProject(DEFAULT_STUDIO_PROJECT);
    setActiveEpisodeId(DEFAULT_STUDIO_PROJECT.episodes[0].id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#2B5876] text-[#0C1E2E]">
        {/* Crisp Medium Sky Broadcast Top Bar (Zero Beige, Zero White Glare) */}
        <header className="min-h-[68px] py-2.5 px-4 sm:px-8 border-b-2 border-[#102436] bg-[#9CC2DC] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 shrink-0">
          <span className="font-display text-xl font-bold tracking-tight text-[#0C1E2E] whitespace-nowrap shrink-0">
            Studio Onda
          </span>

          <nav className="flex flex-wrap items-center gap-4 sm:gap-8 text-[14px] sm:text-[15px] font-bold">
            <button
              type="button"
              onClick={() => setWorkspaceTab('preview')}
              className={`py-1.5 sm:py-2 border-b-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceTab === 'preview'
                  ? 'border-[#9E3B2B] text-[#0C1E2E]'
                  : 'border-transparent text-[#163047] hover:text-[#0C1E2E]'
              }`}
            >
              Anteprima Studio
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceTab('episodes')}
              className={`py-1.5 sm:py-2 border-b-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceTab === 'episodes'
                  ? 'border-[#9E3B2B] text-[#0C1E2E]'
                  : 'border-transparent text-[#163047] hover:text-[#0C1E2E]'
              }`}
            >
              Episodi e MP3
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceTab('settings')}
              className={`py-1.5 sm:py-2 border-b-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceTab === 'settings'
                  ? 'border-[#9E3B2B] text-[#0C1E2E]'
                  : 'border-transparent text-[#163047] hover:text-[#0C1E2E]'
              }`}
            >
              Impostazioni Grafica
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-lg bg-[#9E3B2B] hover:bg-[#822F21] text-[#F2F6FA] text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-2 border-[#5E1F15]"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Scarica HTML</span>
            </button>
          </div>
        </header>

        {/* Full-Width Uncluttered Workspace */}
        <main className="flex-1 w-full p-3 sm:p-8">
          {workspaceTab === 'preview' && (
            <div className="max-w-[1320px] mx-auto space-y-4">
              <div className="bg-[#E8C568] border-2 border-[#102436] rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[15px] font-bold text-[#141108]">
                  Anteprima interattiva della tua pagina podcast ·{' '}
                  <button
                    type="button"
                    onClick={() => setWorkspaceTab('episodes')}
                    className="text-[#9E3B2B] font-bold underline cursor-pointer"
                  >
                    Modifica episodi e MP3
                  </button>
                </p>

                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#8CC2AE] border-2 border-[#102436]">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-3.5 py-1.5 rounded-md text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-2 ${
                      previewDevice === 'desktop'
                        ? 'bg-[#D8E7F3] text-[#0C1E2E] border-[#102436]'
                        : 'text-[#0B241B] hover:bg-[#C2E0D5] border-transparent'
                    }`}
                  >
                    <Monitor className="w-4 h-4" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-3.5 py-1.5 rounded-md text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-2 ${
                      previewDevice === 'mobile'
                        ? 'bg-[#D8E7F3] text-[#0C1E2E] border-[#102436]'
                        : 'text-[#0B241B] hover:bg-[#C2E0D5] border-transparent'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    Mobile
                  </button>
                </div>
              </div>

              <div
                className={
                  previewDevice === 'mobile'
                    ? 'max-w-[440px] mx-auto transition-all duration-300'
                    : 'w-full transition-all duration-300'
                }
              >
                <RadioStudioView
                  settings={project.settings}
                  episodes={project.episodes}
                  activeEpisodeId={activeEpisodeId}
                  onSelectEpisode={setActiveEpisodeId}
                  onTimeUpdate={setCurrentPlaybackSeconds}
                  isPreviewViewportMobile={previewDevice === 'mobile'}
                />
              </div>
            </div>
          )}

          {workspaceTab === 'episodes' && (
            <EpisodeWorkspace
              episodes={project.episodes}
              activeEpisodeId={activeEpisodeId}
              currentPlaybackSeconds={currentPlaybackSeconds}
              onSelectEpisode={setActiveEpisodeId}
              onUpdateEpisode={handleUpdateEpisode}
              onAddEpisode={handleAddEpisode}
              onDuplicateEpisode={handleDuplicateEpisode}
              onDeleteEpisode={handleDeleteEpisode}
              onMoveEpisode={handleMoveEpisode}
              onGoToPreview={() => setWorkspaceTab('preview')}
            />
          )}

          {workspaceTab === 'settings' && (
            <StudioSettingsView
              settings={project.settings}
              onUpdateSettings={handleUpdateSettings}
              onResetDemo={handleResetDemo}
              onGoToPreview={() => setWorkspaceTab('preview')}
            />
          )}
        </main>

        <ExportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          project={project}
          activeEpisodeId={activeEpisodeId}
        />
      </div>
    </MotionConfig>
  );
}

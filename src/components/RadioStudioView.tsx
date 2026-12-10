import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Disc3,
  Download,
  FileText,
  Headphones,
  ListMusic,
  Pause,
  Play,
  Radio,
  RotateCcw,
  RotateCw,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ContentDefaultTab, PodcastEpisode, StudioSettings } from '../types/podcast';
import { getContrastText, STUDIO_THEMES } from '../utils/themeTokens';
import { formatTime, parseTimestampToSeconds } from '../utils/mediaHelpers';
import { getDemoStudioAudioDataUri } from '../utils/audioDemo';
import { VuMeterCanvas } from './VuMeterCanvas';

interface RadioStudioViewProps {
  settings: StudioSettings;
  episodes: PodcastEpisode[];
  activeEpisodeId: string;
  onSelectEpisode: (id: string) => void;
  onTimeUpdate?: (seconds: number) => void;
  isPreviewViewportMobile?: boolean;
}

type ContentTab = ContentDefaultTab;

const PLAYBACK_RATES = [0.8, 1, 1.2, 1.5, 2];

export function RadioStudioView({
  settings,
  episodes,
  activeEpisodeId,
  onSelectEpisode,
  onTimeUpdate,
  isPreviewViewportMobile = false,
}: RadioStudioViewProps) {
  const theme = STUDIO_THEMES[settings.theme] ?? STUDIO_THEMES.oceano;
  const accent = settings.accentColor || '#9E3B2B';
  const accentText = getContrastText(accent);

  const activeEpisode = useMemo(
    () => episodes.find((ep) => ep.id === activeEpisodeId) ?? episodes[0],
    [episodes, activeEpisodeId]
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const connectedElRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [coverError, setCoverError] = useState(false);
  const [contentTab, setContentTab] = useState<ContentTab>(
    settings.defaultTab === 'story' ||
      settings.defaultTab === 'notes' ||
      settings.defaultTab === 'transcript'
      ? settings.defaultTab
      : 'all'
  );
  const [transcriptQuery, setTranscriptQuery] = useState('');
  const [mobilePlaylistOpen, setMobilePlaylistOpen] = useState(false);

  useEffect(() => {
    setContentTab(
      settings.defaultTab === 'story' ||
        settings.defaultTab === 'notes' ||
        settings.defaultTab === 'transcript'
        ? settings.defaultTab
        : 'all'
    );
  }, [settings.defaultTab]);

  useEffect(() => {
    setCoverError(false);
    setAudioError(null);
    setCurrentTime(0);
    setDuration(0);
  }, [activeEpisode?.id, activeEpisode?.coverUrl, activeEpisode?.mp3Url]);

  const resolvedAudioSrc = useMemo(() => {
    if (!activeEpisode) return '';
    const trimmed = activeEpisode.mp3Url.trim();
    if (trimmed.length > 0) return trimmed;
    return getDemoStudioAudioDataUri();
  }, [activeEpisode]);

  const isUsingDemoAudio = !activeEpisode?.mp3Url?.trim();

  const ensureAnalyserIfSameOrigin = () => {
    const el = audioRef.current;
    if (!el || connectedElRef.current === el) return;
    const src = resolvedAudioSrc;
    const isSafeForWebAudio =
      src.startsWith('data:') ||
      src.startsWith('blob:') ||
      src.startsWith('/') ||
      src.startsWith(window.location.origin);

    if (!isSafeForWebAudio) {
      analyserRef.current = null;
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      const source = audioCtxRef.current.createMediaElementSource(el);
      const analyser = audioCtxRef.current.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);
      analyser.connect(audioCtxRef.current.destination);
      analyserRef.current = analyser;
      connectedElRef.current = el;
    } catch {
      analyserRef.current = null;
    }
  };

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = playbackRate;
    el.volume = isMuted ? 0 : volume;
  }, [playbackRate, volume, isMuted]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    setAudioError(null);
    if (el.paused) {
      ensureAnalyserIfSameOrigin();
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setAudioError(
          'Impossibile riprodurre il file audio. Verifica che il link MP3 sia pubblico e valido.'
        );
        setIsPlaying(false);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const seekTo = async (seconds: number, autoPlay = false) => {
    const el = audioRef.current;
    if (!el) return;
    const maxDur =
      Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration || 0;
    const clamped = Math.max(0, maxDur > 0 ? Math.min(seconds, maxDur) : seconds);
    el.currentTime = clamped;
    setCurrentTime(clamped);
    onTimeUpdate?.(clamped);
    if (autoPlay && el.paused) {
      await togglePlay();
    }
  };

  const handleSelectEpisode = (epId: string) => {
    if (epId === activeEpisode?.id) return;
    const wasPlaying = isPlaying;
    setIsPlaying(false);
    onSelectEpisode(epId);
    setMobilePlaylistOpen(false);
    if (wasPlaying) {
      setTimeout(() => {
        const el = audioRef.current;
        if (el) {
          el.play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        }
      }, 90);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetDur = duration > 0 ? duration : 0;
    if (targetDur > 0) {
      seekTo(ratio * targetDur);
    }
  };

  const transcriptBlocks = useMemo(() => {
    if (!activeEpisode?.transcript) return [];
    const lines = activeEpisode.transcript
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed = lines.map((line, index) => {
      const match = line.match(/^\[(\d{1,2}:\d{2}(?::\d{2})?)\]\s*(.*)$/);
      if (match) {
        return {
          index,
          timestampLabel: match[1],
          seconds: parseTimestampToSeconds(match[1]),
          text: match[2],
        };
      }
      return {
        index,
        timestampLabel: null,
        seconds: null,
        text: line,
      };
    });

    if (!transcriptQuery.trim()) return parsed;
    const q = transcriptQuery.toLowerCase();
    return parsed.filter(
      (b) =>
        b.text.toLowerCase().includes(q) ||
        (b.timestampLabel && b.timestampLabel.includes(q))
    );
  }, [activeEpisode?.transcript, transcriptQuery]);

  const activeTranscriptIndex = useMemo(() => {
    let activeIdx = -1;
    for (let i = 0; i < transcriptBlocks.length; i++) {
      const sec = transcriptBlocks[i].seconds;
      if (sec !== null && currentTime >= sec) {
        activeIdx = transcriptBlocks[i].index;
      }
    }
    return activeIdx;
  }, [transcriptBlocks, currentTime]);

  if (!activeEpisode) {
    return (
      <div
        className="w-full min-h-[480px] flex flex-col items-center justify-center p-10 text-center rounded-xl border-2"
        style={{
          backgroundColor: theme.pageBg,
          borderColor: theme.borderColor,
          color: theme.sheetTextPrimary,
        }}
      >
        <Radio className="w-10 h-10 mb-3 opacity-60" />
        <h2 className="font-display text-2xl font-bold mb-2">
          Nessun episodio in scaletta
        </h2>
        <p className="text-base max-w-md" style={{ color: theme.sheetTextMuted }}>
          Aggiungi il primo episodio nella scheda Episodi e Audio per visualizzare il lettore.
        </p>
      </div>
    );
  }

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // ZONE 4: Distinct Lateral Episode Playlist
  const sidebarContent = (
    <aside
      aria-label="Elenco episodi"
      className="flex flex-col h-full rounded-xl border-2 overflow-hidden"
      style={{
        backgroundColor: theme.sidebarBg,
        borderColor: theme.sidebarBorder,
      }}
    >
      <div
        className="px-5 py-4 border-b-2 flex items-center justify-between gap-3"
        style={{
          backgroundColor: theme.headerBg,
          borderColor: theme.sidebarBorder,
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ListMusic className="w-5 h-5 shrink-0" style={{ color: accent }} />
          <h2
            className="font-display text-lg font-bold tracking-tight truncate"
            style={{ color: theme.sidebarTextPrimary }}
          >
            Elenco episodi
          </h2>
        </div>
        <span
          className="font-mono-tabular text-sm font-semibold shrink-0"
          style={{ color: theme.sidebarTextMuted }}
        >
          {episodes.length} {episodes.length === 1 ? 'puntata' : 'puntate'}
        </span>
      </div>

      <div
        className="flex-1 overflow-y-auto studio-scroll divide-y"
        style={{ borderColor: theme.sidebarBorder }}
      >
        {episodes.map((ep, idx) => {
          const isCurrent = ep.id === activeEpisode.id;
          return (
            <button
              key={ep.id}
              type="button"
              onClick={() => handleSelectEpisode(ep.id)}
              className="w-full text-left px-4 py-4 flex items-start gap-3.5 transition-colors duration-150 focus-visible:outline-none cursor-pointer"
              style={{
                backgroundColor: isCurrent ? theme.sidebarActiveBg : 'transparent',
                borderColor: theme.sidebarBorder,
              }}
            >
              <div
                className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border-2 relative flex items-center justify-center"
                style={{
                  borderColor: isCurrent ? accent : theme.sidebarBorder,
                  backgroundColor: theme.dialBg,
                }}
              >
                {ep.coverUrl ? (
                  <img
                    src={ep.coverUrl}
                    alt={`Copertina ${ep.title}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Disc3 className="w-6 h-6" style={{ color: theme.dialText }} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div
                  className="flex items-center justify-between gap-2 text-sm font-mono-tabular mb-1"
                  style={{ color: isCurrent ? accent : theme.sidebarTextMuted }}
                >
                  <span className="truncate font-bold">
                    {ep.number || `EP. ${String(idx + 1).padStart(2, '0')}`}
                  </span>
                  <span className="shrink-0 font-medium">{ep.durationLabel || '—'}</span>
                </div>
                <p
                  className="text-base font-bold leading-snug line-clamp-2"
                  style={{ color: theme.sidebarTextPrimary }}
                >
                  {ep.title}
                </p>
                <div
                  className="mt-1.5 flex items-center gap-2 text-sm font-medium"
                  style={{ color: theme.sidebarTextMuted }}
                >
                  <span className="truncate">{ep.date}</span>
                  {isCurrent && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold shrink-0" style={{ color: accent }}>
                        {isPlaying ? 'In ascolto' : 'Attivo'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );

  const showTwoColumns = !isPreviewViewportMobile;

  return (
    <div
      className="w-full rounded-xl border-2 overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: theme.pageBg,
        borderColor: theme.borderColor,
      }}
    >
      <audio
        ref={audioRef}
        src={resolvedAudioSrc}
        preload="metadata"
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          setCurrentTime(t);
          onTimeUpdate?.(t);
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d)) setDuration(d);
        }}
        onEnded={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          if (activeEpisode.mp3Url.trim()) {
            setAudioError(
              'Il file MP3 non risponde. Controlla che il link sia pubblico e accessibile.'
            );
          }
        }}
      />

      {/* ZONE 1: Broadcast Station Tuner Header */}
      <header
        className={`${
          isPreviewViewportMobile ? 'px-4 py-3.5' : 'px-4 sm:px-8 py-4'
        } border-b-2 flex flex-wrap items-center justify-between gap-3 sm:gap-4`}
        style={{
          backgroundColor: theme.headerBg,
          borderColor: theme.headerBorder,
          color: theme.headerText,
        }}
      >
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg border-2 flex items-center justify-center shrink-0"
            style={{
              backgroundColor: theme.consoleBg,
              borderColor: theme.headerBorder,
              color: accent,
            }}
          >
            <Radio className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1
              className="font-display text-lg sm:text-2xl font-bold tracking-tight truncate"
              style={{ color: theme.headerText }}
            >
              {settings.stationName || 'Studio Podcast'}
            </h1>
            <div
              className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-medium"
              style={{ color: theme.headerMuted }}
            >
              {settings.stationTagline && (
                <span className="truncate">{settings.stationTagline}</span>
              )}
              {settings.stationTagline && settings.hostName && (
                <span aria-hidden="true">·</span>
              )}
              {settings.hostName && (
                <span className="truncate">{settings.hostName}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
          {settings.frequency && (
            <div
              className="px-3 py-1.5 rounded-lg border-2 font-mono-tabular text-xs sm:text-sm font-bold tracking-wide whitespace-nowrap shrink-0"
              style={{
                backgroundColor: theme.consoleBg,
                borderColor: theme.headerBorder,
                color: theme.headerText,
              }}
            >
              {settings.frequency}
            </div>
          )}

          <div
            role="status"
            aria-live="polite"
            className="px-3.5 py-1.5 rounded-lg border-2 font-mono-tabular text-xs sm:text-sm font-bold tracking-wider whitespace-nowrap shrink-0 transition-colors duration-200"
            style={{
              backgroundColor: isPlaying ? accent : theme.consoleBg,
              borderColor: isPlaying ? accent : theme.headerBorder,
              color: isPlaying ? accentText : theme.headerText,
            }}
          >
            {isPlaying ? 'IN ONDA' : 'IN PAUSA'}
          </div>

          {!showTwoColumns && (
            <button
              type="button"
              onClick={() => setMobilePlaylistOpen((v) => !v)}
              className="px-3 py-1.5 rounded-lg border-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: theme.consoleBg,
                borderColor: theme.headerBorder,
                color: theme.headerText,
              }}
            >
              <ListMusic className="w-4 h-4" />
              Episodi ({episodes.length})
            </button>
          )}
        </div>
      </header>

      {/* Mobile Collapsible Playlist Drawer */}
      <AnimatePresence>
        {!showTwoColumns && mobilePlaylistOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="p-4 border-b-2"
            style={{ borderColor: theme.borderColor, backgroundColor: theme.pageBg }}
          >
            <div className="max-h-80 overflow-y-auto">{sidebarContent}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Studio Desk Grid */}
      <div
        className={`grid gap-5 ${
          isPreviewViewportMobile ? 'p-3.5' : 'p-3.5 sm:p-8 sm:gap-7'
        } ${showTwoColumns ? 'lg:grid-cols-12 items-start' : 'grid-cols-1'}`}
      >
        {showTwoColumns && settings.sidebarPosition === 'left' && (
          <div className="lg:col-span-4 lg:sticky lg:top-6">{sidebarContent}</div>
        )}

        <div className={showTwoColumns ? 'lg:col-span-8 space-y-6 min-w-0' : 'space-y-5 min-w-0'}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeEpisode.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5 sm:space-y-6 min-w-0"
            >
              {/* ZONE 2: Broadcast Player Deck */}
              <section
                aria-label="Lettore audio dello studio"
                className={`rounded-xl border-2 min-w-0 ${
                  isPreviewViewportMobile ? 'p-4' : 'p-4 sm:p-7'
                }`}
                style={{
                  backgroundColor: theme.consoleBg,
                  borderColor: theme.consoleBorder,
                  color: theme.consoleTextPrimary,
                }}
              >
                <div
                  className={`grid gap-5 sm:gap-6 ${
                    isPreviewViewportMobile
                      ? 'grid-cols-1'
                      : 'md:grid-cols-[224px_1fr] items-center'
                  }`}
                >
                  {/* Personal Cover Artwork Frame */}
                  <div className="flex justify-center md:justify-start">
                    <div
                      className={`relative rounded-xl overflow-hidden border-2 transition-transform duration-300 ${
                        isPreviewViewportMobile
                          ? 'w-44 h-44'
                          : 'w-44 h-44 sm:w-56 sm:h-56 md:w-full md:h-auto md:aspect-square'
                      }`}
                      style={{
                        borderColor: isPlaying ? accent : theme.consoleBorder,
                        backgroundColor: theme.dialBg,
                        transform: isPlaying ? 'scale(1.015)' : 'scale(1)',
                      }}
                    >
                      {activeEpisode.coverUrl && !coverError ? (
                        <img
                          src={activeEpisode.coverUrl}
                          alt={`Copertina personale per ${activeEpisode.title}`}
                          referrerPolicy="no-referrer"
                          onError={() => setCoverError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                          <Disc3
                            className={`w-12 h-12 mb-2 ${
                              isPlaying
                                ? 'animate-vinyl-spin'
                                : 'animate-vinyl-paused'
                            }`}
                            style={{ color: accent }}
                          />
                          <span
                            className="text-sm font-semibold line-clamp-2"
                            style={{ color: theme.dialText }}
                          >
                            {activeEpisode.title}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Console Metadata, VU Meter & Transport */}
                  <div className="min-w-0 space-y-4">
                    <div>
                      <div
                        className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-mono-tabular mb-2"
                        style={{ color: theme.consoleTextMuted }}
                      >
                        <span className="font-bold" style={{ color: accent }}>
                          {activeEpisode.number || 'EPISODIO'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium">{activeEpisode.date}</span>
                        {isUsingDemoAudio && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Audio di prova</span>
                          </>
                        )}
                      </div>

                      <h2
                        className="font-display text-2xl sm:text-3xl font-bold leading-tight tracking-tight"
                        style={{
                          color: theme.consoleTextPrimary,
                          textWrap: 'balance',
                        }}
                      >
                        {activeEpisode.title}
                      </h2>
                      {activeEpisode.subtitle && (
                        <p
                          className="mt-2 text-base leading-relaxed"
                          style={{ color: theme.consoleTextSecondary }}
                        >
                          {activeEpisode.subtitle}
                        </p>
                      )}
                    </div>

                    {settings.showVuMeter && (
                      <div
                        className="rounded-lg border px-3 py-2 overflow-hidden"
                        style={{
                          backgroundColor: theme.dialBg,
                          borderColor: theme.consoleBorder,
                        }}
                      >
                        <VuMeterCanvas
                          isPlaying={isPlaying}
                          currentTime={currentTime}
                          volume={volume}
                          isMuted={isMuted}
                          accentColor={accent}
                          isDark={theme.isDarkConsole}
                          analyserNode={analyserRef.current}
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <div
                        role="slider"
                        tabIndex={0}
                        aria-label="Avanzamento audio"
                        aria-valuemin={0}
                        aria-valuemax={Math.floor(duration || 0)}
                        aria-valuenow={Math.floor(currentTime)}
                        onClick={handleProgressClick}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowRight') seekTo(currentTime + 5);
                          if (e.key === 'ArrowLeft') seekTo(currentTime - 5);
                        }}
                        className="group relative h-4 flex items-center cursor-pointer focus-visible:outline-none"
                      >
                        <div
                          className="w-full h-2.5 rounded-full overflow-hidden"
                          style={{ backgroundColor: theme.waveformTrack }}
                        >
                          <div
                            className="h-full rounded-full transition-[width] duration-75"
                            style={{
                              width: `${progressPct}%`,
                              backgroundColor: accent,
                            }}
                          />
                        </div>
                      </div>
                      <div
                        className="flex items-center justify-between text-sm font-mono-tabular font-semibold"
                        style={{ color: theme.consoleTextMuted }}
                      >
                        <span>{formatTime(currentTime)}</span>
                        <span>
                          {duration > 0
                            ? formatTime(duration)
                            : activeEpisode.durationLabel || '00:00'}
                        </span>
                      </div>
                    </div>

                    {audioError && (
                      <p className="text-sm font-semibold text-red-600">
                        {audioError}
                      </p>
                    )}

                    {/* Tactile Transport Controls */}
                    <div
                      className={`pt-1 flex gap-2.5 ${
                        isPreviewViewportMobile
                          ? 'flex-col items-stretch'
                          : 'flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between'
                      }`}
                    >
                      <div
                        className={
                          isPreviewViewportMobile
                            ? 'w-full grid grid-cols-[auto_1fr_auto] items-center gap-2'
                            : 'w-full sm:w-auto grid grid-cols-[auto_1fr_auto] sm:flex items-center gap-2 sm:gap-2.5'
                        }
                      >
                        <button
                          type="button"
                          onClick={() => seekTo(currentTime - 15)}
                          title="Indietro 15 secondi"
                          className="h-11 px-3 sm:px-3.5 rounded-lg border-2 text-sm font-mono-tabular font-bold flex items-center justify-center gap-1 transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
                          style={{
                            backgroundColor: theme.consoleElevated,
                            borderColor: theme.consoleBorder,
                            color: theme.consoleTextPrimary,
                          }}
                        >
                          <RotateCcw className="w-4 h-4 shrink-0" />
                          <span>15s</span>
                        </button>

                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={
                            isPlaying ? 'Metti in pausa' : 'Riproduci episodio'
                          }
                          className="h-11 px-4 sm:px-6 rounded-lg font-bold text-base flex items-center justify-center gap-2 transition-transform active:scale-95 whitespace-nowrap min-w-0 cursor-pointer"
                          style={{
                            backgroundColor: accent,
                            color: accentText,
                          }}
                        >
                          {isPlaying ? (
                            <Pause className="w-4 h-4 fill-current shrink-0" />
                          ) : (
                            <Play className="w-4 h-4 fill-current shrink-0" />
                          )}
                          <span>{isPlaying ? 'Pausa' : 'Ascolta'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => seekTo(currentTime + 30)}
                          title="Avanti 30 secondi"
                          className="h-11 px-3 sm:px-3.5 rounded-lg border-2 text-sm font-mono-tabular font-bold flex items-center justify-center gap-1 transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
                          style={{
                            backgroundColor: theme.consoleElevated,
                            borderColor: theme.consoleBorder,
                            color: theme.consoleTextPrimary,
                          }}
                        >
                          <span>30s</span>
                          <RotateCw className="w-4 h-4 shrink-0" />
                        </button>
                      </div>

                      <div
                        className={`flex flex-wrap items-center gap-2 ${
                          isPreviewViewportMobile
                            ? 'w-full justify-between'
                            : 'w-full sm:w-auto justify-between sm:justify-start'
                        }`}
                      >
                        {settings.showSpeedControl && (
                          <button
                            type="button"
                            onClick={() => {
                              const nextIdx =
                                (PLAYBACK_RATES.indexOf(playbackRate) + 1) %
                                PLAYBACK_RATES.length;
                              setPlaybackRate(PLAYBACK_RATES[nextIdx]);
                            }}
                            title="Velocità di riproduzione"
                            className="h-10 sm:h-11 px-3 sm:px-3.5 rounded-lg border-2 text-sm font-mono-tabular font-bold whitespace-nowrap shrink-0 cursor-pointer"
                            style={{
                              backgroundColor: theme.consoleElevated,
                              borderColor: theme.consoleBorder,
                              color: theme.consoleTextPrimary,
                            }}
                          >
                            {playbackRate}x
                          </button>
                        )}

                        <div
                          className="h-10 sm:h-11 px-3 rounded-lg border-2 flex items-center gap-2 flex-1 sm:flex-initial min-w-[118px]"
                          style={{
                            backgroundColor: theme.consoleElevated,
                            borderColor: theme.consoleBorder,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setIsMuted((m) => !m)}
                            aria-label={
                              isMuted ? 'Riattiva audio' : 'Disattiva audio'
                            }
                            className="cursor-pointer shrink-0"
                            style={{ color: theme.consoleTextPrimary }}
                          >
                            {isMuted || volume === 0 ? (
                              <VolumeX className="w-4 h-4" />
                            ) : (
                              <Volume2 className="w-4 h-4" />
                            )}
                          </button>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={isMuted ? 0 : volume}
                            onChange={(e) => {
                              setIsMuted(false);
                              setVolume(Number(e.target.value));
                            }}
                            aria-label="Volume"
                            className="w-full sm:w-20 min-w-[56px] cursor-pointer"
                            style={{ accentColor: accent }}
                          />
                        </div>

                        {settings.showDownloadButton &&
                          activeEpisode.mp3Url.trim() && (
                            <a
                              href={activeEpisode.mp3Url}
                              download
                              target="_blank"
                              rel="noreferrer"
                              title="Scarica file MP3"
                              className="h-10 sm:h-11 px-3 sm:px-3.5 rounded-lg border-2 text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                              style={{
                                backgroundColor: theme.consoleElevated,
                                borderColor: theme.waveformTrack,
                                color: theme.consoleTextPrimary,
                              }}
                            >
                              <Download className="w-4 h-4 shrink-0" />
                              MP3
                            </a>
                          )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Filter Bar for Testo / Note / Trascrizione */}
              <div
                className={`rounded-xl border-2 flex flex-wrap items-center justify-between gap-3 ${
                  isPreviewViewportMobile ? 'p-3.5' : 'px-4 sm:px-5 py-3.5'
                }`}
                style={{
                  backgroundColor: theme.consoleBg,
                  borderColor: theme.borderColor,
                }}
              >
                <div
                  className={`flex flex-wrap items-center gap-1 p-1 rounded-lg border-2 ${
                    isPreviewViewportMobile ? 'w-full' : 'w-full sm:w-auto'
                  }`}
                  style={{
                    backgroundColor: theme.dialBg,
                    borderColor: theme.borderColor,
                  }}
                >
                  {(
                    [
                      { id: 'all', label: 'Tutto' },
                      { id: 'story', label: 'Testo' },
                      { id: 'notes', label: 'Note & Approfondimenti' },
                      { id: 'transcript', label: 'Trascrizione' },
                    ] as const
                  ).map((tab) => {
                    const active = contentTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setContentTab(tab.id)}
                        className="px-3 py-1.5 rounded-md text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border-2"
                        style={{
                          backgroundColor: active ? accent : 'transparent',
                          borderColor: active ? accent : 'transparent',
                          color: active ? accentText : theme.consoleTextPrimary,
                        }}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {settings.showSearchTranscript &&
                  (contentTab === 'all' || contentTab === 'transcript') && (
                    <div
                      className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 w-full sm:w-64"
                      style={{
                        backgroundColor: theme.dialBg,
                        borderColor: theme.borderColor,
                      }}
                    >
                      <Search
                        className="w-4 h-4 shrink-0"
                        style={{ color: theme.consoleTextMuted }}
                      />
                      <input
                        type="text"
                        value={transcriptQuery}
                        onChange={(e) => setTranscriptQuery(e.target.value)}
                        placeholder="Cerca nella trascrizione..."
                        className="bg-transparent text-sm font-semibold w-full focus:outline-none"
                        style={{ color: theme.consoleTextPrimary }}
                      />
                      {transcriptQuery && (
                        <button
                          type="button"
                          onClick={() => setTranscriptQuery('')}
                          aria-label="Pulisci ricerca"
                          style={{ color: theme.consoleTextMuted }}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
              </div>

              {/* SECTION 1: Testo dell'episodio (Contenuto editoriale extra) */}
              {(contentTab === 'all' || contentTab === 'story') && (
                <section
                  aria-label="Testo di approfondimento dell'episodio"
                  className="rounded-xl border-2 overflow-hidden"
                  style={{
                    backgroundColor: theme.storyBg,
                    borderColor: theme.borderColor,
                    color: theme.sheetTextPrimary,
                  }}
                >
                  <div
                    className="px-6 py-4 border-b-2 flex flex-wrap items-center justify-between gap-2"
                    style={{
                      backgroundColor: theme.storyHeaderBg,
                      borderColor: theme.borderColor,
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen
                        className="w-5 h-5"
                        style={{ color: theme.sheetTextPrimary }}
                      />
                      <h3 className="font-display text-xl font-bold tracking-tight">
                        Testo dell&apos;episodio
                      </h3>
                    </div>
                    <span className="text-sm font-bold opacity-85">
                      Racconto e contenuto extra
                    </span>
                  </div>
                  <div className="p-6 sm:p-8">
                    {(activeEpisode.storyText || '').trim() ? (
                      <div
                        className="space-y-4 max-w-[68ch] text-[17px] leading-[1.75] font-medium"
                        style={{ color: theme.sheetTextSecondary }}
                      >
                        {activeEpisode.storyText
                          .split(/\n\s*\n/)
                          .map((para, i) => (
                            <p key={i} className="whitespace-pre-line">
                              {para}
                            </p>
                          ))}
                      </div>
                    ) : (
                      <p
                        className="text-base font-medium"
                        style={{ color: theme.sheetTextMuted }}
                      >
                        Nessun testo aggiuntivo inserito per questo episodio.
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* SECTION 2: Note e Approfondimenti */}
              {(contentTab === 'all' || contentTab === 'notes') && (
                <section
                  aria-label="Note e approfondimenti dell'episodio"
                  className="rounded-xl border-2 overflow-hidden"
                  style={{
                    backgroundColor: theme.notesBg,
                    borderColor: theme.borderColor,
                    color: theme.sheetTextPrimary,
                  }}
                >
                  <div
                    className="px-6 py-4 border-b-2 flex flex-wrap items-center justify-between gap-2"
                    style={{
                      backgroundColor: theme.notesHeaderBg,
                      borderColor: theme.borderColor,
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <Headphones
                        className="w-5 h-5"
                        style={{ color: theme.sheetTextPrimary }}
                      />
                      <h3 className="font-display text-xl font-bold tracking-tight">
                        Note e approfondimenti
                      </h3>
                    </div>
                    <span className="text-sm font-bold opacity-85">
                      Riferimenti, strumenti e spunti
                    </span>
                  </div>
                  <div className="p-6 sm:p-8">
                    {(activeEpisode.notes || '').trim() ? (
                      <div
                        className="space-y-4 max-w-[68ch] text-[17px] leading-[1.75] font-medium"
                        style={{ color: theme.sheetTextSecondary }}
                      >
                        {activeEpisode.notes
                          .split(/\n\s*\n/)
                          .map((para, i) => (
                            <p key={i} className="whitespace-pre-line">
                              {para}
                            </p>
                          ))}
                      </div>
                    ) : (
                      <p
                        className="text-base font-medium"
                        style={{ color: theme.sheetTextMuted }}
                      >
                        Nessuna nota di approfondimento inserita per questo episodio.
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* SECTION 3: Trascrizione */}
              {(contentTab === 'all' || contentTab === 'transcript') && (
                <section
                  aria-label="Trascrizione dell'episodio"
                  className="rounded-xl border-2 overflow-hidden"
                  style={{
                    backgroundColor: theme.transcriptBg,
                    borderColor: theme.borderColor,
                    color: theme.sheetTextPrimary,
                  }}
                >
                  <div
                    className="px-6 py-4 border-b-2 flex flex-wrap items-center justify-between gap-2"
                    style={{
                      backgroundColor: theme.transcriptHeaderBg,
                      borderColor: theme.borderColor,
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText
                        className="w-5 h-5"
                        style={{ color: theme.sheetTextPrimary }}
                      />
                      <h3 className="font-display text-xl font-bold tracking-tight">
                        Trascrizione
                      </h3>
                    </div>
                    <span className="text-sm font-bold opacity-85">
                      Clicca su un orario per saltare a quel punto
                    </span>
                  </div>

                  <div className="p-6 sm:p-8">
                    {transcriptBlocks.length > 0 ? (
                      <div className="space-y-3 max-w-[70ch]">
                        {transcriptBlocks.map((block) => {
                          const isActiveSegment =
                            block.index === activeTranscriptIndex && isPlaying;
                          return (
                            <div
                              key={block.index}
                              className="flex items-start gap-3.5 rounded-lg px-3.5 py-2.5 transition-colors duration-150 border"
                              style={{
                                backgroundColor: isActiveSegment
                                  ? theme.transcriptHeaderBg
                                  : 'transparent',
                                borderColor: isActiveSegment
                                  ? theme.borderColor
                                  : 'transparent',
                              }}
                            >
                              {block.timestampLabel &&
                                block.seconds !== null && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      seekTo(block.seconds!, true)
                                    }
                                    className="font-mono-tabular text-sm font-bold px-2.5 py-0.5 rounded border-2 shrink-0 mt-0.5 transition-transform active:scale-95 cursor-pointer"
                                    style={{
                                      backgroundColor: isActiveSegment
                                        ? accent
                                        : theme.consoleElevated,
                                      borderColor: theme.borderColor,
                                      color: isActiveSegment
                                        ? accentText
                                        : theme.sheetTextPrimary,
                                    }}
                                  >
                                    {block.timestampLabel}
                                  </button>
                                )}
                              <p
                                className="text-[17px] leading-relaxed font-medium"
                                style={{ color: theme.sheetTextSecondary }}
                              >
                                {block.text}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p
                        className="text-base font-medium"
                        style={{ color: theme.sheetTextMuted }}
                      >
                        {transcriptQuery
                          ? 'Nessun risultato trovato per questa ricerca.'
                          : 'Nessuna trascrizione inserita per questo episodio.'}
                      </p>
                    )}
                  </div>
                </section>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {showTwoColumns && settings.sidebarPosition === 'right' && (
          <div className="lg:col-span-4 lg:sticky lg:top-6">{sidebarContent}</div>
        )}
      </div>
    </div>
  );
}

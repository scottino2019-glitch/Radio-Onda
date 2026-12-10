import { PodcastEpisode, StudioProject } from '../types/podcast';
import { getDemoStudioAudioDataUri } from './audioDemo';
import { resolveImageForStandaloneExport } from './mediaHelpers';
import { getContrastText, STUDIO_THEMES } from './themeTokens';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/<\//g, '<\\/');
}

export function slugifyFilename(title: string): string {
  const clean = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'studio-podcast';
}

export async function generateStandaloneHtml(
  project: StudioProject,
  initialEpisodeId?: string
): Promise<string> {
  const { settings } = project;
  const theme = STUDIO_THEMES[settings.theme] ?? STUDIO_THEMES.oceano;
  const accent = settings.accentColor || '#9E3B2B';
  const accentText = getContrastText(accent);

  // Resolve any local cover images into self-contained Data URIs
  const resolvedEpisodes: PodcastEpisode[] = await Promise.all(
    project.episodes.map(async (ep) => ({
      ...ep,
      coverUrl: await resolveImageForStandaloneExport(ep.coverUrl),
    }))
  );

  const hasAnyEmptyMp3 = resolvedEpisodes.some((ep) => !ep.mp3Url.trim());
  const demoAudioUri = hasAnyEmptyMp3 ? getDemoStudioAudioDataUri() : '';

  const payload = {
    settings,
    episodes: resolvedEpisodes,
    initialEpisodeId: initialEpisodeId || resolvedEpisodes[0]?.id || '',
    demoAudioUri,
  };

  const titleSafe = escapeHtml(settings.stationName || 'Studio Podcast');
  const descSafe = escapeHtml(
    settings.stationTagline || 'Pagina podcast in stile studio radiofonico'
  );

  return `<!doctype html>
<html lang="it">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${titleSafe}</title>
  <meta name="description" content="${descSafe}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg-page: ${theme.pageBg};
      --border: ${theme.borderColor};
      --header-bg: ${theme.headerBg};
      --header-border: ${theme.headerBorder};
      --header-text: ${theme.headerText};
      --header-muted: ${theme.headerMuted};
      --console-bg: ${theme.consoleBg};
      --console-elevated: ${theme.consoleElevated};
      --console-border: ${theme.consoleBorder};
      --console-text: ${theme.consoleTextPrimary};
      --console-text-sec: ${theme.consoleTextSecondary};
      --console-muted: ${theme.consoleTextMuted};
      --bg-dial: ${theme.dialBg};
      --dial-text: ${theme.dialText};
      --track: ${theme.waveformTrack};
      --sheet-bg: ${theme.sheetBg};
      --sheet-elevated: ${theme.sheetElevated};
      --sheet-border: ${theme.sheetBorder};
      --sheet-text: ${theme.sheetTextPrimary};
      --sheet-text-sec: ${theme.sheetTextSecondary};
      --sheet-muted: ${theme.sheetTextMuted};
      --story-bg: ${theme.storyBg};
      --story-header: ${theme.storyHeaderBg};
      --notes-bg: ${theme.notesBg};
      --notes-header: ${theme.notesHeaderBg};
      --transcript-bg: ${theme.transcriptBg};
      --transcript-header: ${theme.transcriptHeaderBg};
      --sidebar-bg: ${theme.sidebarBg};
      --sidebar-active: ${theme.sidebarActiveBg};
      --sidebar-border: ${theme.sidebarBorder};
      --sidebar-text: ${theme.sidebarTextPrimary};
      --sidebar-muted: ${theme.sidebarTextMuted};
      --accent: ${accent};
      --accent-text: ${accentText};
      --font-display: 'Bricolage Grotesque', system-ui, -apple-system, sans-serif;
      --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; font-size: 16px; }
    body {
      background: var(--bg-page);
      color: var(--sheet-text);
      font-family: var(--font-sans);
      -webkit-font-smoothing: antialiased;
      min-height: 100vh;
      line-height: 1.55;
    }

    .studio-shell {
      max-width: 1320px;
      margin: 0 auto;
      padding: 20px;
    }

    .studio-frame {
      background: var(--bg-page);
      border: 2px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
    }

    .studio-header {
      background: var(--header-bg);
      border-bottom: 2px solid var(--header-border);
      color: var(--header-text);
      padding: 18px 28px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .brand-group {
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 0;
    }

    .brand-icon {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      background: var(--console-bg);
      border: 2px solid var(--header-border);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--accent);
      flex-shrink: 0;
    }

    .station-title {
      font-family: var(--font-display);
      font-size: 1.45rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0;
      color: var(--header-text);
    }

    .station-meta {
      font-size: 0.92rem;
      font-weight: 600;
      color: var(--header-muted);
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 2px;
    }

    .header-status {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .freq-box {
      background: var(--console-bg);
      border: 2px solid var(--header-border);
      color: var(--header-text);
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 0.9rem;
      font-weight: 700;
      padding: 7px 14px;
      border-radius: 8px;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .onair-box {
      background: var(--console-bg);
      border: 2px solid var(--header-border);
      color: var(--header-text);
      font-family: var(--font-mono);
      font-size: 0.9rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      padding: 7px 14px;
      border-radius: 8px;
      white-space: nowrap;
      transition: background-color 200ms ease, color 200ms ease, border-color 200ms ease;
    }

    .onair-box.live {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--accent-text);
    }

    .mobile-playlist-btn {
      display: none;
      background: var(--console-bg);
      border: 2px solid var(--header-border);
      color: var(--header-text);
      font-family: var(--font-sans);
      font-size: 0.9rem;
      font-weight: 700;
      padding: 7px 14px;
      border-radius: 8px;
      cursor: pointer;
    }

    .studio-grid {
      display: grid;
      grid-template-columns: ${
        settings.sidebarPosition === 'left' ? '340px 1fr' : '1fr 340px'
      };
      gap: 28px;
      padding: 28px;
      align-items: start;
    }

    .main-column {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 24px;
      order: ${settings.sidebarPosition === 'left' ? 2 : 1};
    }

    .sidebar-column {
      min-width: 0;
      position: sticky;
      top: 24px;
      order: ${settings.sidebarPosition === 'left' ? 1 : 2};
      background: var(--sidebar-bg);
      border: 2px solid var(--sidebar-border);
      border-radius: 14px;
      overflow: hidden;
    }

    @keyframes episodeEnter {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .episode-anim {
      animation: episodeEnter 260ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    .player-deck {
      background: var(--console-bg);
      border: 2px solid var(--console-border);
      color: var(--console-text);
      border-radius: 14px;
      padding: 26px;
      display: grid;
      grid-template-columns: 224px 1fr;
      gap: 24px;
      align-items: center;
    }

    .cover-wrap {
      width: 224px;
      height: 224px;
      border-radius: 12px;
      overflow: hidden;
      border: 2px solid var(--console-border);
      background: var(--bg-dial);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1), border-color 260ms ease;
    }

    .cover-wrap.playing {
      border-color: var(--accent);
      transform: scale(1.018);
    }

    .cover-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .cover-fallback {
      padding: 16px;
      text-align: center;
      color: var(--dial-text);
      font-size: 0.92rem;
      font-weight: 700;
    }

    .ep-kicker {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 0.88rem;
      color: var(--console-muted);
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;
    }

    .ep-kicker .ep-num {
      color: var(--accent);
      font-weight: 700;
    }

    .ep-title {
      font-family: var(--font-display);
      font-size: clamp(1.55rem, 2.7vw, 2.05rem);
      font-weight: 700;
      line-height: 1.2;
      letter-spacing: -0.02em;
      text-wrap: balance;
      margin: 0;
      color: var(--console-text);
    }

    .ep-subtitle {
      margin: 10px 0 0;
      font-size: 1rem;
      line-height: 1.6;
      color: var(--console-text-sec);
      font-weight: 500;
    }

    .vu-box {
      margin-top: 16px;
      background: var(--bg-dial);
      border: 1px solid var(--console-border);
      border-radius: 10px;
      padding: 8px 12px;
      overflow: hidden;
    }

    #vuCanvas {
      width: 100%;
      height: 44px;
      display: block;
    }

    .progress-wrap {
      margin-top: 16px;
    }

    .progress-rail {
      height: 14px;
      display: flex;
      align-items: center;
      cursor: pointer;
    }

    .progress-track {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: var(--track);
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      width: 0%;
      background: var(--accent);
      border-radius: 999px;
      transition: width 80ms linear;
    }

    .time-row {
      display: flex;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--console-muted);
      margin-top: 6px;
    }

    .controls-row {
      margin-top: 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .transport-group, .aux-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .btn {
      font-family: var(--font-sans);
      border: 2px solid var(--console-border);
      background: var(--console-elevated);
      color: var(--console-text);
      border-radius: 9px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.94rem;
      font-weight: 700;
      padding: 9px 14px;
      white-space: nowrap;
      transition: transform 120ms ease, opacity 150ms ease;
      text-decoration: none;
    }

    .btn:active { transform: scale(0.96); }

    .btn-mono {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
    }

    .btn-play {
      background: var(--accent);
      color: var(--accent-text);
      border-color: var(--accent);
      font-weight: 700;
      font-size: 1rem;
      padding: 10px 24px;
    }

    .vol-box {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 7px 12px;
      border-radius: 9px;
      border: 2px solid var(--console-border);
      background: var(--console-elevated);
      color: var(--console-text);
    }

    .vol-box input[type="range"] {
      width: 74px;
      accent-color: var(--accent);
      cursor: pointer;
    }

    .filter-bar {
      background: var(--console-bg);
      border: 2px solid var(--border);
      border-radius: 14px;
      padding: 14px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .seg-tabs {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 4px;
      border-radius: 9px;
      background: var(--bg-dial);
      border: 2px solid var(--border);
    }

    .seg-tab {
      border: 2px solid transparent;
      background: transparent;
      color: var(--console-text);
      font-family: var(--font-sans);
      font-size: 0.9rem;
      font-weight: 700;
      padding: 7px 14px;
      border-radius: 6px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
    }

    .seg-tab.active {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--accent-text);
    }

    .search-box {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--bg-dial);
      border: 2px solid var(--border);
      border-radius: 8px;
      padding: 8px 12px;
      width: 260px;
      max-width: 100%;
    }

    .search-box input {
      background: transparent;
      border: none;
      outline: none;
      color: var(--console-text);
      font-family: var(--font-sans);
      font-size: 0.9rem;
      font-weight: 600;
      width: 100%;
    }

    .search-clear {
      background: none;
      border: none;
      color: var(--console-muted);
      cursor: pointer;
      padding: 0;
      display: flex;
      align-items: center;
    }

    .editorial-sections {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .section-card {
      border: 2px solid var(--border);
      color: var(--sheet-text);
      border-radius: 14px;
      overflow: hidden;
    }

    .section-card.story { background: var(--story-bg); }
    .section-card.notes { background: var(--notes-bg); }
    .section-card.transcript { background: var(--transcript-bg); }

    .section-head {
      padding: 16px 24px;
      border-bottom: 2px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .section-card.story .section-head { background: var(--story-header); }
    .section-card.notes .section-head { background: var(--notes-header); }
    .section-card.transcript .section-head { background: var(--transcript-header); }

    .section-title-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .section-heading {
      font-family: var(--font-display);
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -0.015em;
      margin: 0;
      color: var(--sheet-text);
    }

    .section-sub {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--sheet-text);
      opacity: 0.85;
    }

    .section-body {
      padding: 28px 32px;
    }

    .reading-prose {
      max-width: 68ch;
      color: var(--sheet-text-sec);
      font-size: 1.0625rem;
      line-height: 1.75;
      font-weight: 500;
    }

    .reading-prose p {
      margin: 0 0 16px;
      white-space: pre-line;
    }

    .reading-prose p:last-child { margin-bottom: 0; }

    .empty-msg {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: var(--sheet-muted);
    }

    .transcript-list {
      max-width: 70ch;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .transcript-row {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      padding: 10px 14px;
      border-radius: 9px;
      border: 1px solid transparent;
      transition: background-color 180ms ease, border-color 180ms ease;
    }

    .transcript-row.active {
      background: var(--transcript-header);
      border-color: var(--border);
    }

    .cue-btn {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 0.88rem;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 6px;
      border: 2px solid var(--border);
      background: var(--console-elevated);
      color: var(--sheet-text);
      cursor: pointer;
      flex-shrink: 0;
      margin-top: 2px;
      transition: transform 120ms ease;
    }

    .cue-btn:active { transform: scale(0.95); }

    .transcript-row.active .cue-btn {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--accent-text);
    }

    .transcript-text {
      margin: 0;
      font-size: 1.0625rem;
      line-height: 1.65;
      font-weight: 500;
      color: var(--sheet-text-sec);
    }

    .playlist-head {
      padding: 16px 20px;
      background: var(--header-bg);
      border-bottom: 2px solid var(--sidebar-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .playlist-title {
      font-family: var(--font-display);
      font-size: 1.05rem;
      font-weight: 700;
      margin: 0;
      color: var(--header-text);
    }

    .playlist-count {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--header-muted);
    }

    .playlist-items {
      max-height: 70vh;
      overflow-y: auto;
    }

    .playlist-item {
      width: 100%;
      text-align: left;
      background: transparent;
      border: none;
      border-bottom: 1px solid var(--sidebar-border);
      padding: 15px 16px;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      cursor: pointer;
      color: var(--sidebar-text);
      font-family: inherit;
      transition: background-color 150ms ease;
    }

    .playlist-item:last-child { border-bottom: none; }
    .playlist-item.active { background: var(--sidebar-active); }

    .playlist-thumb {
      width: 54px;
      height: 54px;
      border-radius: 8px;
      overflow: hidden;
      border: 2px solid var(--sidebar-border);
      background: var(--bg-dial);
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .playlist-item.active .playlist-thumb {
      border-color: var(--accent);
    }

    .playlist-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .playlist-meta {
      display: flex;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--sidebar-muted);
      margin-bottom: 4px;
    }

    .playlist-item.active .playlist-meta-num {
      color: var(--accent);
      font-weight: 700;
    }

    .playlist-ep-title {
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.38;
      margin: 0;
      color: var(--sidebar-text);
    }

    .playlist-ep-sub {
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--sidebar-muted);
      margin-top: 4px;
    }

    .audio-error {
      margin-top: 10px;
      font-size: 0.92rem;
      font-weight: 700;
      color: #9E3B2B;
    }

    @media (max-width: 960px) {
      .studio-shell { padding: 12px; }
      .studio-header { padding: 14px 18px; }
      .mobile-playlist-btn { display: inline-flex; align-items: center; gap: 6px; }
      .studio-grid { grid-template-columns: 1fr; padding: 16px; gap: 20px; }
      .sidebar-column { position: static; order: -1; display: none; }
      .sidebar-column.mobile-open { display: block; }
      .main-column { order: 1; }
      .player-deck { grid-template-columns: 1fr; text-align: left; }
      .cover-wrap { width: 200px; height: 200px; margin: 0 auto; }
      .section-body { padding: 22px 20px; }
    }

    @media (max-width: 600px) {
      .studio-shell { padding: 8px; }
      .studio-header { padding: 14px 16px; }
      .studio-grid { padding: 12px; gap: 16px; }
      .player-deck { padding: 16px; gap: 18px; min-width: 0; }
      .cover-wrap { width: 176px; height: 176px; }
      .controls-row { flex-direction: column; align-items: stretch; gap: 10px; }
      .transport-group {
        display: grid;
        grid-template-columns: auto 1fr auto;
        width: 100%;
        gap: 8px;
      }
      .transport-group .btn { justify-content: center; padding: 10px 12px; min-width: 0; }
      .transport-group .btn-play { width: 100%; justify-content: center; padding: 10px 16px; }
      .aux-group { width: 100%; justify-content: space-between; gap: 8px; }
      .aux-group .btn { padding: 9px 12px; }
      .vol-box { flex: 1 1 118px; min-width: 0; justify-content: space-between; }
      .vol-box input[type="range"] { width: 100%; min-width: 56px; max-width: 110px; }
      .filter-bar { padding: 12px 14px; }
      .seg-tabs { width: 100%; }
      .seg-tab { padding: 6px 10px; font-size: 0.85rem; }
      .section-body { padding: 18px 16px; }
    }

    @media (prefers-reduced-motion: reduce) {
      .episode-anim, .cover-wrap, .onair-box {
        animation: none !important;
        transition: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="studio-shell">
    <div class="studio-frame">
      <header class="studio-header">
        <div class="brand-group">
          <div class="brand-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></svg>
          </div>
          <div>
            <h1 class="station-title" id="stationName"></h1>
            <div class="station-meta" id="stationMeta"></div>
          </div>
        </div>
        <div class="header-status">
          <div class="freq-box" id="freqBox"></div>
          <div class="onair-box" id="onAirBox" role="status" aria-live="polite">IN PAUSA</div>
          <button type="button" class="mobile-playlist-btn" id="mobilePlaylistBtn">Episodi</button>
        </div>
      </header>

      <div class="studio-grid">
        <main class="main-column" id="mainColumn">
          <section class="player-deck" id="playerDeck">
            <div class="cover-wrap" id="coverWrap"></div>
            <div style="min-width:0">
              <div class="ep-kicker" id="epKicker"></div>
              <h2 class="ep-title" id="epTitle"></h2>
              <p class="ep-subtitle" id="epSubtitle"></p>

              <div class="vu-box" id="vuBox">
                <canvas id="vuCanvas" aria-hidden="true"></canvas>
              </div>

              <div class="progress-wrap">
                <div class="progress-rail" id="progressRail" role="slider" tabindex="0" aria-label="Avanzamento audio">
                  <div class="progress-track">
                    <div class="progress-fill" id="progressFill"></div>
                  </div>
                </div>
                <div class="time-row">
                  <span id="timeCurrent">00:00</span>
                  <span id="timeTotal">00:00</span>
                </div>
              </div>

              <div class="audio-error" id="audioError" style="display:none"></div>

              <div class="controls-row">
                <div class="transport-group">
                  <button type="button" class="btn btn-mono" id="btnBack15">-15s</button>
                  <button type="button" class="btn btn-play" id="btnPlay">Ascolta</button>
                  <button type="button" class="btn btn-mono" id="btnFwd30">+30s</button>
                </div>
                <div class="aux-group">
                  <button type="button" class="btn btn-mono" id="btnSpeed">1x</button>
                  <div class="vol-box">
                    <button type="button" id="btnMute" style="background:none;border:none;color:var(--console-text);cursor:pointer;padding:0;display:flex" aria-label="Volume">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                    </button>
                    <input type="range" id="volRange" min="0" max="1" step="0.05" value="0.9" aria-label="Controllo volume" />
                  </div>
                  <a class="btn" id="btnDownload" download target="_blank" rel="noreferrer" style="display:none">Scarica MP3</a>
                </div>
              </div>
            </div>
          </section>

          <div class="filter-bar">
            <div class="seg-tabs" id="segTabs">
              <button type="button" class="seg-tab" data-tab="all">Tutto</button>
              <button type="button" class="seg-tab" data-tab="story">Testo</button>
              <button type="button" class="seg-tab" data-tab="notes">Note &amp; Approfondimenti</button>
              <button type="button" class="seg-tab" data-tab="transcript">Trascrizione</button>
            </div>
            <div class="search-box" id="searchBox">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--console-muted);flex-shrink:0"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input type="text" id="searchInput" placeholder="Cerca nella trascrizione..." />
              <button type="button" class="search-clear" id="searchClear" aria-label="Pulisci ricerca" style="display:none">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          </div>

          <div class="editorial-sections" id="editorialSections"></div>
        </main>

        <aside class="sidebar-column" id="sidebarColumn" aria-label="Scaletta episodi">
          <div class="playlist-head">
            <h2 class="playlist-title">Elenco episodi</h2>
            <span class="playlist-count" id="playlistCount"></span>
          </div>
          <div class="playlist-items" id="playlistItems"></div>
        </aside>
      </div>
    </div>
  </div>

  <audio id="studioAudio" preload="metadata"></audio>

  <script>
    (function() {
      const DATA = ${safeJsonForScript(payload)};
      const settings = DATA.settings;
      const episodes = DATA.episodes;
      let activeId = DATA.initialEpisodeId || (episodes[0] && episodes[0].id) || '';
      const rawDefaultTab = settings.defaultTab;
      let currentTab = (rawDefaultTab === 'story' || rawDefaultTab === 'notes' || rawDefaultTab === 'transcript') ? rawDefaultTab : 'all';
      let searchQuery = '';
      let isPlaying = false;
      let speedIdx = 1;
      const speeds = [0.8, 1, 1.2, 1.5, 2];
      let isMuted = false;
      let volume = 0.9;

      const audio = document.getElementById('studioAudio');
      const onAirBox = document.getElementById('onAirBox');
      const coverWrap = document.getElementById('coverWrap');
      const btnPlay = document.getElementById('btnPlay');
      const progressFill = document.getElementById('progressFill');
      const timeCurrent = document.getElementById('timeCurrent');
      const timeTotal = document.getElementById('timeTotal');
      const audioError = document.getElementById('audioError');
      const btnDownload = document.getElementById('btnDownload');
      const btnSpeed = document.getElementById('btnSpeed');
      const vuBox = document.getElementById('vuBox');
      const searchBox = document.getElementById('searchBox');
      const searchInput = document.getElementById('searchInput');
      const searchClear = document.getElementById('searchClear');
      const sidebarColumn = document.getElementById('sidebarColumn');

      // Static Header Setup
      document.getElementById('stationName').textContent = settings.stationName || 'Studio Podcast';
      const metaParts = [settings.stationTagline, settings.hostName].filter(Boolean);
      document.getElementById('stationMeta').textContent = metaParts.join(' · ');
      const freqBox = document.getElementById('freqBox');
      if (settings.frequency) {
        freqBox.textContent = settings.frequency;
      } else {
        freqBox.style.display = 'none';
      }
      if (!settings.showVuMeter) vuBox.style.display = 'none';
      if (!settings.showSpeedControl) btnSpeed.style.display = 'none';
      if (!settings.showSearchTranscript) searchBox.style.display = 'none';

      document.getElementById('mobilePlaylistBtn').addEventListener('click', function() {
        sidebarColumn.classList.toggle('mobile-open');
      });

      function fmt(sec) {
        if (!isFinite(sec) || sec < 0) return '00:00';
        const r = Math.floor(sec);
        const h = Math.floor(r / 3600);
        const m = Math.floor((r % 3600) / 60);
        const s = r % 60;
        const p = (n) => String(n).padStart(2, '0');
        return h > 0 ? p(h) + ':' + p(m) + ':' + p(s) : p(m) + ':' + p(s);
      }

      function parseStamp(str) {
        const parts = str.split(':').map(Number);
        if (parts.length === 2) return parts[0] * 60 + parts[1];
        if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
        return 0;
      }

      function activeEpisode() {
        return episodes.find((e) => e.id === activeId) || episodes[0];
      }

      function setPlayingUI(playing) {
        isPlaying = playing;
        onAirBox.textContent = playing ? 'IN ONDA' : 'IN PAUSA';
        onAirBox.classList.toggle('live', playing);
        coverWrap.classList.toggle('playing', playing);
        btnPlay.textContent = playing ? 'Pausa' : 'Ascolta';
        renderPlaylist();
      }

      function escapeText(t) {
        const d = document.createElement('div');
        d.textContent = t || '';
        return d.innerHTML;
      }

      function renderCover(ep) {
        coverWrap.innerHTML = '';
        if (ep.coverUrl) {
          const img = document.createElement('img');
          img.src = ep.coverUrl;
          img.alt = 'Copertina ' + ep.title;
          img.referrerPolicy = 'no-referrer';
          img.onerror = function() {
            coverWrap.innerHTML = '<div class="cover-fallback">' + escapeText(ep.title) + '</div>';
          };
          coverWrap.appendChild(img);
        } else {
          coverWrap.innerHTML = '<div class="cover-fallback">' + escapeText(ep.title) + '</div>';
        }
      }

      function buildSectionHeader(iconSvg, titleText, subText) {
        const head = document.createElement('div');
        head.className = 'section-head';

        const titleWrap = document.createElement('div');
        titleWrap.className = 'section-title-wrap';
        titleWrap.innerHTML = iconSvg;

        const h = document.createElement('h3');
        h.className = 'section-heading';
        h.textContent = titleText;
        titleWrap.appendChild(h);

        const sub = document.createElement('span');
        sub.className = 'section-sub';
        sub.textContent = subText;

        head.appendChild(titleWrap);
        head.appendChild(sub);
        return head;
      }

      function renderEditorial() {
        const ep = activeEpisode();
        if (!ep) return;
        const container = document.getElementById('editorialSections');
        container.innerHTML = '';

        // Update active tab buttons
        document.querySelectorAll('.seg-tab').forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.tab === currentTab);
        });
        searchBox.style.display =
          settings.showSearchTranscript && (currentTab === 'all' || currentTab === 'transcript')
            ? 'flex'
            : 'none';
        searchClear.style.display = searchQuery ? 'flex' : 'none';

        const bookIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>';
        const headphonesIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>';
        const fileTextIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>';

        // SECTION 1: Testo dell'episodio (Contenuto extra)
        if (currentTab === 'all' || currentTab === 'story') {
          const card = document.createElement('section');
          card.className = 'section-card story';
          card.setAttribute('aria-label', "Testo di approfondimento dell'episodio");
          card.appendChild(buildSectionHeader(bookIcon, "Testo dell'episodio", 'Racconto e contenuto extra'));

          const body = document.createElement('div');
          body.className = 'section-body';
          const storyVal = (ep.storyText || '').trim();
          if (storyVal) {
            const prose = document.createElement('div');
            prose.className = 'reading-prose';
            storyVal.split(/\\n\\s*\\n/).forEach((para) => {
              const p = document.createElement('p');
              p.textContent = para;
              prose.appendChild(p);
            });
            body.appendChild(prose);
          } else {
            const empty = document.createElement('p');
            empty.className = 'empty-msg';
            empty.textContent = 'Nessun testo aggiuntivo inserito per questo episodio.';
            body.appendChild(empty);
          }
          card.appendChild(body);
          container.appendChild(card);
        }

        // SECTION 2: Note e approfondimenti
        if (currentTab === 'all' || currentTab === 'notes') {
          const card = document.createElement('section');
          card.className = 'section-card notes';
          card.setAttribute('aria-label', "Note e approfondimenti dell'episodio");
          card.appendChild(buildSectionHeader(headphonesIcon, 'Note e approfondimenti', 'Riferimenti, strumenti e spunti'));

          const body = document.createElement('div');
          body.className = 'section-body';
          const notesVal = (ep.notes || '').trim();
          if (notesVal) {
            const prose = document.createElement('div');
            prose.className = 'reading-prose';
            notesVal.split(/\\n\\s*\\n/).forEach((para) => {
              const p = document.createElement('p');
              p.textContent = para;
              prose.appendChild(p);
            });
            body.appendChild(prose);
          } else {
            const empty = document.createElement('p');
            empty.className = 'empty-msg';
            empty.textContent = 'Nessuna nota di approfondimento inserita per questo episodio.';
            body.appendChild(empty);
          }
          card.appendChild(body);
          container.appendChild(card);
        }

        // SECTION 3: Trascrizione
        if (currentTab === 'all' || currentTab === 'transcript') {
          const card = document.createElement('section');
          card.className = 'section-card transcript';
          card.setAttribute('aria-label', "Trascrizione dell'episodio");
          card.appendChild(buildSectionHeader(fileTextIcon, 'Trascrizione', 'Clicca su un orario per saltare a quel punto'));

          const body = document.createElement('div');
          body.className = 'section-body';

          const list = document.createElement('div');
          list.className = 'transcript-list';
          list.id = 'transcriptList';

          const lines = (ep.transcript || '').split(/\\r?\\n/).map((l) => l.trim()).filter(Boolean);
          const q = searchQuery.trim().toLowerCase();
          const filtered = lines.filter((l) => !q || l.toLowerCase().includes(q));

          if (filtered.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'empty-msg';
            empty.textContent = q ? 'Nessun risultato trovato per questa ricerca.' : 'Nessuna trascrizione inserita per questo episodio.';
            body.appendChild(empty);
          } else {
            filtered.forEach((line) => {
              const row = document.createElement('div');
              row.className = 'transcript-row';
              const match = line.match(/^\\[(\\d{1,2}:\\d{2}(?::\\d{2})?)\\]\\s*(.*)$/);
              if (match) {
                const secVal = parseStamp(match[1]);
                row.dataset.sec = String(secVal);
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'cue-btn';
                btn.textContent = match[1];
                btn.addEventListener('click', function() {
                  audio.currentTime = secVal;
                  if (audio.paused) {
                    audio.play().catch(function(){});
                  }
                });
                row.appendChild(btn);

                const p = document.createElement('p');
                p.className = 'transcript-text';
                p.textContent = match[2];
                row.appendChild(p);
              } else {
                const p = document.createElement('p');
                p.className = 'transcript-text';
                p.textContent = line;
                row.appendChild(p);
              }
              list.appendChild(row);
            });
            body.appendChild(list);
          }
          card.appendChild(body);
          container.appendChild(card);
        }
      }

      function highlightTranscript(t) {
        const rows = document.querySelectorAll('#transcriptList .transcript-row[data-sec]');
        let activeRow = null;
        rows.forEach((row) => {
          row.classList.remove('active');
          const secVal = Number(row.dataset.sec);
          if (isPlaying && t >= secVal) activeRow = row;
        });
        if (activeRow) activeRow.classList.add('active');
      }

      function renderPlaylist() {
        const container = document.getElementById('playlistItems');
        container.innerHTML = '';
        document.getElementById('playlistCount').textContent =
          episodes.length + (episodes.length === 1 ? ' puntata' : ' puntate');

        episodes.forEach((ep, i) => {
          const isCurrent = ep.id === activeId;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'playlist-item' + (isCurrent ? ' active' : '');
          btn.addEventListener('click', function() {
            if (ep.id !== activeId) {
              const resume = isPlaying;
              activeId = ep.id;
              loadEpisode(resume);
              sidebarColumn.classList.remove('mobile-open');
            }
          });

          const thumb = document.createElement('div');
          thumb.className = 'playlist-thumb';
          if (ep.coverUrl) {
            const img = document.createElement('img');
            img.src = ep.coverUrl;
            img.alt = '';
            img.referrerPolicy = 'no-referrer';
            thumb.appendChild(img);
          }
          btn.appendChild(thumb);

          const info = document.createElement('div');
          info.style.flex = '1';
          info.style.minWidth = '0';

          const meta = document.createElement('div');
          meta.className = 'playlist-meta';
          meta.innerHTML = '<span class="playlist-meta-num">' + escapeText(ep.number || 'EP. ' + (i + 1)) + '</span><span>' + escapeText(ep.durationLabel || '—') + '</span>';
          info.appendChild(meta);

          const title = document.createElement('p');
          title.className = 'playlist-ep-title';
          title.textContent = ep.title;
          info.appendChild(title);

          const sub = document.createElement('div');
          sub.className = 'playlist-ep-sub';
          sub.textContent = ep.date + (isCurrent ? (isPlaying ? ' · In ascolto' : ' · Attivo') : '');
          info.appendChild(sub);

          btn.appendChild(info);
          container.appendChild(btn);
        });
      }

      function loadEpisode(autoPlay) {
        const ep = activeEpisode();
        if (!ep) return;
        const deck = document.getElementById('playerDeck');
        deck.classList.remove('episode-anim');
        void deck.offsetWidth;
        deck.classList.add('episode-anim');

        renderCover(ep);
        const kickerParts = ['<span class="ep-num">' + escapeText(ep.number || 'EPISODIO') + '</span>', '<span>' + escapeText(ep.date) + '</span>'];
        if (!ep.mp3Url || !ep.mp3Url.trim()) kickerParts.push('<span>Audio di prova</span>');
        document.getElementById('epKicker').innerHTML = kickerParts.join('<span>·</span>');
        document.getElementById('epTitle').textContent = ep.title;
        document.getElementById('epSubtitle').textContent = ep.subtitle || '';

        audioError.style.display = 'none';
        progressFill.style.width = '0%';
        timeCurrent.textContent = '00:00';
        timeTotal.textContent = ep.durationLabel || '00:00';

        const src = (ep.mp3Url && ep.mp3Url.trim()) ? ep.mp3Url.trim() : DATA.demoAudioUri;
        audio.src = src;
        audio.playbackRate = speeds[speedIdx];
        audio.volume = isMuted ? 0 : volume;

        if (settings.showDownloadButton && ep.mp3Url && ep.mp3Url.trim()) {
          btnDownload.href = ep.mp3Url.trim();
          btnDownload.style.display = 'inline-flex';
        } else {
          btnDownload.style.display = 'none';
        }

        renderEditorial();
        renderPlaylist();

        if (autoPlay && src) {
          audio.play().catch(function() { setPlayingUI(false); });
        } else {
          setPlayingUI(false);
        }
      }

      // Controls
      btnPlay.addEventListener('click', function() {
        audioError.style.display = 'none';
        if (audio.paused) {
          audio.play().catch(function() {
            audioError.textContent = 'Impossibile riprodurre il file audio. Verifica che il link MP3 sia pubblico.';
            audioError.style.display = 'block';
          });
        } else {
          audio.pause();
        }
      });

      document.getElementById('btnBack15').addEventListener('click', function() {
        audio.currentTime = Math.max(0, audio.currentTime - 15);
      });

      document.getElementById('btnFwd30').addEventListener('click', function() {
        const max = isFinite(audio.duration) ? audio.duration : audio.currentTime + 30;
        audio.currentTime = Math.min(max, audio.currentTime + 30);
      });

      btnSpeed.addEventListener('click', function() {
        speedIdx = (speedIdx + 1) % speeds.length;
        audio.playbackRate = speeds[speedIdx];
        btnSpeed.textContent = speeds[speedIdx] + 'x';
      });

      document.getElementById('volRange').addEventListener('input', function(e) {
        isMuted = false;
        volume = Number(e.target.value);
        audio.volume = volume;
      });

      document.getElementById('btnMute').addEventListener('click', function() {
        isMuted = !isMuted;
        audio.volume = isMuted ? 0 : volume;
      });

      document.getElementById('progressRail').addEventListener('click', function(e) {
        if (!isFinite(audio.duration) || audio.duration <= 0) return;
        const rect = this.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        audio.currentTime = ratio * audio.duration;
      });

      document.querySelectorAll('.seg-tab').forEach((btn) => {
        btn.addEventListener('click', function() {
          currentTab = this.dataset.tab;
          renderEditorial();
        });
      });

      searchInput.addEventListener('input', function(e) {
        searchQuery = e.target.value;
        renderEditorial();
      });

      searchClear.addEventListener('click', function() {
        searchQuery = '';
        searchInput.value = '';
        renderEditorial();
      });

      audio.addEventListener('play', function() { setPlayingUI(true); });
      audio.addEventListener('pause', function() { setPlayingUI(false); highlightTranscript(audio.currentTime); });
      audio.addEventListener('ended', function() { setPlayingUI(false); });
      audio.addEventListener('loadedmetadata', function() {
        if (isFinite(audio.duration)) timeTotal.textContent = fmt(audio.duration);
      });
      audio.addEventListener('timeupdate', function() {
        timeCurrent.textContent = fmt(audio.currentTime);
        if (isFinite(audio.duration) && audio.duration > 0) {
          progressFill.style.width = ((audio.currentTime / audio.duration) * 100) + '%';
        }
        highlightTranscript(audio.currentTime);
      });

      // Keyboard shortcuts (Space to play/pause when not typing)
      document.addEventListener('keydown', function(e) {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        if (e.code === 'Space') {
          e.preventDefault();
          btnPlay.click();
        }
      });

      // Smooth 60fps VU Meter Canvas
      if (settings.showVuMeter) {
        const canvas = document.getElementById('vuCanvas');
        const ctx = canvas.getContext('2d');
        const bars = new Array(36).fill(0.06);
        let phase = 0;

        function drawVu() {
          const dpr = window.devicePixelRatio || 1;
          const rect = canvas.getBoundingClientRect();
          const w = Math.max(120, Math.floor(rect.width));
          const h = Math.max(36, Math.floor(rect.height));
          if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
            canvas.width = w * dpr;
            canvas.height = h * dpr;
          }
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, w, h);

          const count = bars.length;
          const gap = 3;
          const bw = Math.max(2, (w - gap * (count - 1)) / count);
          const effVol = isMuted ? 0 : Math.max(0.15, volume);
          phase += isPlaying ? 0.09 : 0.015;

          for (let i = 0; i < count; i++) {
            let target = 0.05;
            if (isPlaying) {
              const norm = i / count;
              const waveA = Math.sin(phase * 1.7 + i * 0.42 + audio.currentTime * 2.1);
              const waveB = Math.cos(phase * 2.3 - i * 0.28);
              const env = Math.sin(norm * Math.PI) * 0.65 + 0.35;
              target = Math.max(0.08, Math.min(0.96, (0.38 + 0.32 * waveA + 0.24 * waveB) * env * effVol));
            }
            bars[i] = bars[i] + (target - bars[i]) * (isPlaying ? 0.24 : 0.14);
            const bh = Math.max(3, bars[i] * (h - 6));
            const x = i * (bw + gap);
            const y = h - bh;
            const peak = bars[i] > 0.84;
            ctx.fillStyle = peak ? '#9E3B2B' : (isPlaying ? '${accent}' : '${theme.isDarkConsole ? 'rgba(255,255,255,0.28)' : 'rgba(12,30,46,0.28)'}');
            ctx.globalAlpha = isPlaying ? (peak ? 0.92 : 0.78 + bars[i] * 0.2) : 0.78;
            ctx.beginPath();
            ctx.roundRect(x, y, bw, bh, 2);
            ctx.fill();
          }
          ctx.restore();
          requestAnimationFrame(drawVu);
        }
        requestAnimationFrame(drawVu);
      }

      loadEpisode(false);
    })();
  </script>
</body>
</html>`;
}

export type StudioThemeId = 'oceano' | 'bosco' | 'indaco';

export type SidebarPosition = 'left' | 'right';

export type ContentDefaultTab = 'all' | 'story' | 'notes' | 'transcript';

export interface PodcastEpisode {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  date: string;
  durationLabel: string;
  mp3Url: string;
  coverUrl: string;
  storyText: string;
  notes: string;
  transcript: string;
}

export interface StudioSettings {
  stationName: string;
  stationTagline: string;
  frequency: string;
  hostName: string;
  theme: StudioThemeId;
  accentColor: string;
  sidebarPosition: SidebarPosition;
  defaultTab: ContentDefaultTab;
  showVuMeter: boolean;
  showSpeedControl: boolean;
  showDownloadButton: boolean;
  showSearchTranscript: boolean;
}

export interface StudioProject {
  settings: StudioSettings;
  episodes: PodcastEpisode[];
}

export interface StudioThemeTokens {
  id: StudioThemeId;
  label: string;
  description: string;
  isDarkConsole: boolean;
  pageBg: string;
  borderColor: string;
  headerBg: string;
  headerBorder: string;
  headerText: string;
  headerMuted: string;
  consoleBg: string;
  consoleElevated: string;
  consoleBorder: string;
  consoleTextPrimary: string;
  consoleTextSecondary: string;
  consoleTextMuted: string;
  dialBg: string;
  dialText: string;
  waveformTrack: string;
  sheetBg: string;
  sheetElevated: string;
  sheetBorder: string;
  sheetTextPrimary: string;
  sheetTextSecondary: string;
  sheetTextMuted: string;
  storyBg: string;
  storyHeaderBg: string;
  notesBg: string;
  notesHeaderBg: string;
  transcriptBg: string;
  transcriptHeaderBg: string;
  sidebarBg: string;
  sidebarActiveBg: string;
  sidebarBorder: string;
  sidebarTextPrimary: string;
  sidebarTextMuted: string;
}

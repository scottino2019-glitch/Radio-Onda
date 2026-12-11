export function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00';
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function parseTimestampToSeconds(raw: string): number {
  const clean = raw.replace(/[[\]]/g, '').trim();
  const parts = clean.split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

/**
 * Compresses an uploaded personal image file to a Data URI (max 760px square/side)
 * so the exported standalone HTML file stays lightweight and 100% self-contained.
 */
export function compressImageFileToDataUri(file: File, maxDimension = 760): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossibile leggere il file immagine.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato immagine non valido.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reads an MP3/audio file into a Data URI (for small local previews or optional embedding).
 */
export function readFileAsDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossibile leggere il file audio.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

/**
 * Resolves local relative image assets (e.g. /src/assets/images/...) into inline Data URIs
 * during standalone HTML export so the downloaded HTML never has broken relative links.
 */
export async function resolveImageForStandaloneExport(url: string): Promise<string> {
  if (!url) return '';
  if (url.startsWith('data:')) return url;
  // External public HTTPS URLs can remain as links unless they are local app assets
  const isLocalAsset = url.startsWith('/') || url.startsWith(window.location.origin);
  if (!isLocalAsset) return url;

  try {
    const response = await fetch(url);
    if (!response.ok) return url;
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : url);
      reader.onerror = () => resolve(url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

export interface ParsedTranscriptResult {
  formatted: string;
  formatLabel: 'VTT' | 'SRT' | 'TXT';
  cueCount: number;
}

function formatCueTimeFromGroups(
  hoursStr: string | undefined,
  minsStr: string,
  secsStr: string
): string {
  const hours = hoursStr ? Number(hoursStr) : 0;
  const mins = Number(minsStr);
  const secs = Number(secsStr);
  const totalSeconds = hours * 3600 + mins * 60 + secs;
  return formatTime(totalSeconds);
}

function cleanCueLine(line: string): string {
  // Convert WebVTT speaker tags like <v Speaker Name>text -> Speaker Name: text
  const withSpeaker = line.replace(/<v(?:\.[^>\s]+)?\s+([^>]+)>/gi, '$1: ');
  // Strip remaining VTT/SRT formatting tags like <i>, <b>, <c>, timestamps, ASS tags {\an8}
  return withSpeaker
    .replace(/<[^>]+>/g, '')
    .replace(/\{\\[^}]+\}/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .trim();
}

/**
 * Parses .vtt, .srt, or plain .txt files into Studio Onda's clickable [mm:ss] transcript format.
 */
export function parseTranscriptFile(
  rawContent: string,
  filename: string
): ParsedTranscriptResult {
  const normalized = rawContent.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  const ext = filename.toLowerCase().split('.').pop() || '';

  const timingLineRegex =
    /^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{3})/;

  const looksLikeVtt = ext === 'vtt' || /^WEBVTT\b/i.test(normalized);
  const hasCueArrows = normalized.split('\n').some((line) => timingLineRegex.test(line.trim()));

  if (looksLikeVtt || ext === 'srt' || hasCueArrows) {
    const blocks = normalized.split(/\n\s*\n/);
    const outputLines: string[] = [];

    for (const block of blocks) {
      const rawLines = block
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      if (rawLines.length === 0) continue;

      const firstUpper = rawLines[0].toUpperCase();
      if (
        firstUpper.startsWith('WEBVTT') ||
        firstUpper.startsWith('NOTE') ||
        firstUpper.startsWith('STYLE') ||
        firstUpper.startsWith('REGION')
      ) {
        continue;
      }

      const timingIdx = rawLines.findIndex((line) => timingLineRegex.test(line));
      if (timingIdx === -1) continue;

      const match = rawLines[timingIdx].match(timingLineRegex);
      if (!match) continue;

      const timestamp = formatCueTimeFromGroups(match[1], match[2], match[3]);
      const textParts = rawLines
        .slice(timingIdx + 1)
        .map(cleanCueLine)
        .filter(Boolean);

      if (textParts.length > 0) {
        outputLines.push(`[${timestamp}] ${textParts.join(' ')}`);
      }
    }

    if (outputLines.length > 0) {
      return {
        formatted: outputLines.join('\n'),
        formatLabel: looksLikeVtt ? 'VTT' : 'SRT',
        cueCount: outputLines.length,
      };
    }
  }

  // Fallback / Plain .txt transcript
  const plainLines = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    formatted: plainLines.join('\n'),
    formatLabel: 'TXT',
    cueCount: plainLines.length,
  };
}


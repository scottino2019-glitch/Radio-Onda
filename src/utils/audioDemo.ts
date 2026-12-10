// Generates a gentle, playable 16-second warm analog broadcast jingle as a WAV Data URI
// Used only when an episode does not yet have a custom public MP3 URL configured.

let cachedDemoDataUri: string | null = null;

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

export function getDemoStudioAudioDataUri(): string {
  if (cachedDemoDataUri) return cachedDemoDataUri;

  const sampleRate = 22050;
  const durationSec = 16;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(view, 36, 'data');
  view.setUint32(40, numSamples * 2, true);

  // Warm electric-piano style 4-bar studio chord progression (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
  const chords = [
    [174.61, 220.0, 261.63, 329.63],
    [164.81, 196.0, 246.94, 293.66],
    [146.83, 174.61, 220.0, 329.63],
    [130.81, 164.81, 196.0, 246.94],
  ];

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const chordIndex = Math.min(3, Math.floor(t / 4));
    const localT = t - chordIndex * 4;
    const freqs = chords[chordIndex];

    // Smooth Attack & Release envelope per chord
    const attack = Math.min(1, localT / 0.18);
    const release = Math.exp(-localT * 0.55);
    const masterFade = Math.min(1, t / 0.3) * Math.min(1, (durationSec - t) / 0.6);

    let sample = 0;
    for (let f = 0; f < freqs.length; f++) {
      const freq = freqs[f];
      sample += Math.sin(2 * Math.PI * freq * t) * 0.16;
      sample += Math.sin(2 * Math.PI * (freq * 2) * t) * 0.03 * Math.exp(-localT * 1.4);
    }

    // Subtle analog tremolo pulse
    const tremolo = 0.88 + 0.12 * Math.sin(2 * Math.PI * 2.2 * t);
    const value = Math.max(-1, Math.min(1, sample * attack * release * masterFade * tremolo));
    view.setInt16(44 + i * 2, Math.floor(value * 32767), true);
  }

  // Convert ArrayBuffer to base64
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  cachedDemoDataUri = `data:audio/wav;base64,${btoa(binary)}`;
  return cachedDemoDataUri;
}

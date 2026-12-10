import { useEffect, useRef } from 'react';

interface VuMeterCanvasProps {
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  isMuted: boolean;
  accentColor: string;
  isDark: boolean;
  analyserNode: AnalyserNode | null;
}

export function VuMeterCanvas({
  isPlaying,
  currentTime,
  volume,
  isMuted,
  accentColor,
  isDark,
  analyserNode,
}: VuMeterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const barsRef = useRef<number[]>(new Array(36).fill(0.06));
  const phaseRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    const dataArray = analyserNode ? new Uint8Array(analyserNode.frequencyBinCount) : null;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(120, Math.floor(rect.width));
      const height = Math.max(36, Math.floor(rect.height));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const barCount = barsRef.current.length;
      const gap = 3;
      const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);
      const effectiveVol = isMuted ? 0 : Math.max(0.15, volume);

      let hasLiveAnalyserData = false;
      if (analyserNode && dataArray && isPlaying) {
        analyserNode.getByteFrequencyData(dataArray);
        for (let j = 0; j < Math.min(20, dataArray.length); j++) {
          if (dataArray[j] > 2) {
            hasLiveAnalyserData = true;
            break;
          }
        }
      }

      phaseRef.current += isPlaying ? 0.09 : 0.015;

      for (let i = 0; i < barCount; i++) {
        let target = 0.05;
        if (isPlaying) {
          if (hasLiveAnalyserData && dataArray) {
            const binIndex = Math.min(dataArray.length - 1, Math.floor((i / barCount) * (dataArray.length * 0.65)));
            target = Math.max(0.08, (dataArray[binIndex] / 255) * 0.95);
          } else {
            // Smooth procedural broadcast harmonic response for cross-origin public MP3s
            const norm = i / barCount;
            const waveA = Math.sin(phaseRef.current * 1.7 + i * 0.42 + currentTime * 2.1);
            const waveB = Math.cos(phaseRef.current * 2.3 - i * 0.28);
            const speechEnvelope = Math.sin(norm * Math.PI) * 0.65 + 0.35;
            const raw = (0.38 + 0.32 * waveA + 0.24 * waveB) * speechEnvelope * effectiveVol;
            target = Math.max(0.08, Math.min(0.96, raw));
          }
        }

        const prev = barsRef.current[i];
        const next = prev + (target - prev) * (isPlaying ? 0.24 : 0.14);
        barsRef.current[i] = next;

        const barHeight = Math.max(3, next * (height - 6));
        const x = i * (barWidth + gap);
        const y = height - barHeight;

        const isPeak = next > 0.84;
        ctx.fillStyle = isPeak
          ? '#943B2E'
          : isPlaying
          ? accentColor
          : isDark
          ? 'rgba(255,255,255,0.28)'
          : 'rgba(16,32,48,0.28)';

        ctx.globalAlpha = isPlaying ? (isPeak ? 0.92 : 0.78 + next * 0.2) : 0.78;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      ctx.restore();
      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationId);
  }, [isPlaying, currentTime, volume, isMuted, accentColor, isDark, analyserNode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-11 block"
    />
  );
}

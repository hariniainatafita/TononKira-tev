import { useEffect, useRef } from 'react';
import { instrumentalEngine } from '../audio/instrumentalEngine';

interface WaveformCanvasProps {
  isPlaying: boolean;
  progressFraction: number;
  accentColor: string;
  barCount?: number;
  height?: number;
}

export function WaveformCanvas({
  isPlaying,
  progressFraction,
  accentColor,
  barCount = 40,
  height = 28,
}: WaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const cssWidth = canvas.clientWidth || 300;
      const cssHeight = height;

      if (canvas.width !== Math.round(cssWidth * dpr) || canvas.height !== Math.round(cssHeight * dpr)) {
        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      const bars = instrumentalEngine.getFrequencyBars(barCount);
      const gap = 3;
      const barWidth = Math.max(2, (cssWidth - gap * (barCount - 1)) / barCount);

      for (let i = 0; i < barCount; i++) {
        const amp = isPlaying ? bars[i] : 0.16 + 0.12 * Math.abs(Math.sin(i * 0.52));
        const barH = Math.max(4, cssHeight * amp);
        const x = i * (barWidth + gap);
        const y = (cssHeight - barH) / 2;
        const isActive = i / barCount <= progressFraction;

        ctx.fillStyle = isActive ? accentColor : 'rgba(232, 230, 240, 0.18)';
        const r = Math.min(barWidth / 2, barH / 2);
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, r);
        ctx.fill();
      }

      ctx.restore();
      if (isPlaying) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, progressFraction, accentColor, barCount, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ height }}
      className="w-full block"
      aria-hidden="true"
    />
  );
}

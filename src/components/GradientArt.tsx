import { Music2 } from 'lucide-react';
import { getGradientForSong } from '../data/songsData';

interface GradientArtProps {
  id: string;
  size: number;
  cornerRadius?: number;
  showIcon?: boolean;
  isPlayingOverlay?: boolean;
  elevated?: boolean;
  spinHalo?: boolean;
  className?: string;
}

export function GradientArt({
  id,
  size,
  cornerRadius = 18,
  showIcon = true,
  isPlayingOverlay = false,
  elevated = false,
  spinHalo = false,
  className = '',
}: GradientArtProps) {
  const g = getGradientForSong(id);
  const iconSize = Math.round(size * 0.44);

  return (
    <div
      className={`relative shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {elevated && (
        <div
          className={`absolute -inset-2 rounded-[28px] blur-2xl opacity-50 pointer-events-none ${
            spinHalo ? 'animate-tk-spin' : ''
          }`}
          style={{
            background: `linear-gradient(135deg, ${g.from}, ${g.accent}, ${g.to})`,
          }}
          aria-hidden="true"
        />
      )}

      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden"
        style={{
          borderRadius: cornerRadius,
          background: `linear-gradient(135deg, ${g.from}, ${g.to})`,
          boxShadow: elevated
            ? `0 20px 44px -12px ${g.from}99`
            : '0 6px 18px -8px rgba(0, 0, 0, 0.55)',
        }}
      >
        {showIcon && (
          <Music2
            size={iconSize}
            strokeWidth={2.1}
            className="text-white/95 drop-shadow-sm"
            aria-hidden="true"
          />
        )}

        <div
          className={`absolute inset-0 flex items-center justify-center bg-black/55 transition-all duration-200 ${
            isPlayingOverlay
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-75 pointer-events-none'
          }`}
          aria-hidden={!isPlayingOverlay}
        >
          <div className="flex items-end gap-[3px] h-6">
            <span className="w-[4px] h-full rounded-full bg-white animate-tk-eq-1" />
            <span className="w-[4px] h-full rounded-full bg-white animate-tk-eq-2" />
            <span className="w-[4px] h-full rounded-full bg-white animate-tk-eq-3" />
          </div>
        </div>
      </div>
    </div>
  );
}

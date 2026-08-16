import { cn } from '@/lib/utils/cn';

const BAR_COUNT = 32;

export function generateWaveformPattern(seed = 1): number[] {
  return Array.from({ length: BAR_COUNT }, (_, index) => {
    const wave = Math.sin((index + seed) * 0.55) * 0.35 + Math.cos((index + seed) * 0.28) * 0.25;
    return Math.min(1, Math.max(0.18, 0.42 + wave + ((index % 5) * 0.04)));
  });
}

export function AudioWaveform({
  bars,
  progress = 0,
  onSeek,
  variant = 'agent',
  className,
  barClassName,
  listened = false,
}: {
  bars?: number[];
  progress?: number;
  onSeek?: (ratio: number) => void;
  variant?: 'customer' | 'agent';
  className?: string;
  barClassName?: string;
  listened?: boolean;
}) {
  const levels = bars ?? generateWaveformPattern();
  const playedRatio = Math.min(1, Math.max(0, progress));

  return (
    <button
      type="button"
      className={cn(
        'flex h-7 w-full items-center gap-[2px]',
        onSeek ? 'cursor-pointer' : 'cursor-default',
        className,
      )}
      onClick={(event) => {
        if (!onSeek) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        onSeek(ratio);
      }}
      aria-label={onSeek ? 'Seek audio' : undefined}
      disabled={!onSeek}
    >
      {levels.map((level, index) => {
        const barProgress = index / levels.length;
        const isPlayed = barProgress <= playedRatio;
        const height = Math.round(6 + level * 18);

        return (
          <span
            key={index}
            className={cn(
              'w-[3px] shrink-0 rounded-full transition-colors duration-150',
              isPlayed
                ? variant === 'customer'
                  ? 'bg-white'
                  : 'bg-[#25D366]'
                : variant === 'customer'
                  ? listened
                    ? 'bg-white/35'
                    : 'bg-white/55'
                  : listened
                    ? 'bg-slate-500/55 dark:bg-slate-500/70'
                    : 'bg-slate-400/70 dark:bg-slate-500/80',
              barClassName,
            )}
            style={{ height: `${height}px` }}
          />
        );
      })}
    </button>
  );
}

export const WAVEFORM_BAR_COUNT = BAR_COUNT;

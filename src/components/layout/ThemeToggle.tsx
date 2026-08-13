import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '@/lib/theme/useTheme';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="relative inline-flex items-center gap-0.5 p-1 rounded-lg border border-border bg-muted/50">
      <button
        type="button"
        onClick={() => setTheme('light')}
        title="Light Mode"
        aria-label="Switch to Light Mode"
        className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-medium transition-all ${
          theme === 'light'
            ? 'bg-card text-primary shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => setTheme('dark')}
        title="Dark Mode"
        aria-label="Switch to Dark Mode"
        className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-medium transition-all ${
          theme === 'dark'
            ? 'bg-card text-primary shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => setTheme('system')}
        title="System Preference"
        aria-label="Switch to System Preference"
        className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-medium transition-all ${
          theme === 'system'
            ? 'bg-card text-primary shadow-sm'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <Monitor className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

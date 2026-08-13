# IMPLEMENTATION GUIDE — Master Design System

## 1. CSS Setup & Theme Tokens
The CSS variable tokens are defined in `src/index.css` using standard CSS custom properties for `:root` (Light mode) and `.dark` (Dark mode).

### Example Token Mapping
```css
:root {
  --bg-base: #f8fafc;
  --bg-surface: #ffffff;
  --bg-elevated: #ffffff;
  --bg-subtle: #f1f5f9;
  --border-subtle: #e2e8f0;
  --border-default: #cbd5e1;
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #94a3b8;
  --color-primary: #2563eb;
  --color-primary-hover: #1d4ed8;
}

.dark {
  --bg-base: #0b0f17;
  --bg-surface: #111827;
  --bg-elevated: #1f2937;
  --bg-subtle: #1e293b;
  --border-subtle: #1f2937;
  --border-default: #374151;
  --text-primary: #f8fafc;
  --text-secondary: #cbd5e1;
  --text-muted: #64748b;
  --color-primary: #3b82f6;
  --color-primary-hover: #60a5fa;
}
```

## 2. React Theme Context & Hook
Theme state is persisted in `localStorage` under key `ticket_system_theme`.

### Usage
```tsx
import { useTheme } from '@/lib/theme/useTheme';

export function MyComponent() {
  const { theme, isDark, setTheme, toggleTheme } = useTheme();

  return (
    <button onClick={toggleTheme}>
      Current Mode: {isDark ? 'Dark' : 'Light'}
    </button>
  );
}
```

## 3. Atomic Component Guidelines

### Buttons
- **Primary**: Solid background with primary contrast text.
- **Secondary / Outline**: Subtle border with hover fill.
- **Ghost**: Transparent background with text hover state.
- **Destructive**: Rose background for dangerous actions.

### Cards & Panels
- Surface background (`--bg-surface`) with subtle border (`--border-subtle`) and rounded corners (`rounded-xl`).
- Hover effects with elevation shadow transition (`transition-shadow hover:shadow-md`).

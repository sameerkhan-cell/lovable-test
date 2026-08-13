# MASTER DESIGN PROMPT — Ticket System Frontend

## Overview
Comprehensive design specification and prompt architecture for the Ticket System Frontend platform.

## 1. Color Palette System

### Light Mode Variables (`:root`)
- `--bg-base`: `#f8fafc` (Slate 50)
- `--bg-surface`: `#ffffff` (White)
- `--bg-elevated`: `#ffffff` (White, card elevated)
- `--bg-subtle`: `#f1f5f9` (Slate 100)
- `--border-subtle`: `#e2e8f0` (Slate 200)
- `--border-default`: `#cbd5e1` (Slate 300)
- `--text-primary`: `#0f172a` (Slate 900)
- `--text-secondary`: `#475569` (Slate 600)
- `--text-muted`: `#94a3b8` (Slate 400)

### Dark Mode Variables (`.dark`)
- `--bg-base`: `#0b0f17` (Deep Dark Slate)
- `--bg-surface`: `#111827` (Gray 900)
- `--bg-elevated`: `#1f2937` (Gray 800)
- `--bg-subtle`: `#1e293b` (Slate 800)
- `--border-subtle`: `#1f2937` (Gray 800)
- `--border-default`: `#374151` (Gray 700)
- `--text-primary`: `#f8fafc` (Slate 50)
- `--text-secondary`: `#cbd5e1` (Slate 300)
- `--text-muted`: `#64748b` (Slate 500)

### Strategic Accents & Semantic Colors
- **Primary / Brand (Cyan-Blue)**: `--color-primary: #3b82f6` / Dark: `#60a5fa`
- **Success (Emerald)**: `--color-success: #10b981` / Light: `#ecfdf5`
- **Warning (Amber)**: `--color-warning: #f59e0b` / Light: `#fffbeb`
- **Destructive / Error (Rose)**: `--color-danger: #f43f5e` / Light: `#fff1f2`
- **Info (Sky)**: `--color-info: #06b6d4` / Light: `#ecfeff`
- **Accent (Fuchsia/Purple)**: `--color-accent: #a855f7` / Light: `#faf5ff`

## 2. Typography System
- **Font Stack**: Inter, 'Segoe UI', system-ui, sans-serif
- **H1**: 32px / 2.25rem, SemiBold / Bold (`font-bold text-3xl`)
- **H2**: 24px / 1.5rem, SemiBold (`font-semibold text-2xl`)
- **H3**: 20px / 1.25rem, SemiBold (`font-semibold text-xl`)
- **H4**: 16px / 1rem, SemiBold (`font-semibold text-base`)
- **Body**: 14px / 0.875rem, Regular (`text-sm`)
- **Body Small**: 13px / 0.8125rem, Regular (`text-xs`)
- **Caption**: 12px / 0.75rem, Medium (`text-xs text-muted`)

## 3. Component Architecture
- **Atoms**: `Button`, `Badge`, `Input`, `Avatar`, `Card`, `Tooltip`
- **Molecules**: `TicketCard`, `MessageBubble`, `StatusBadge`, `Modal`
- **Organisms**: `Topbar`, `Sidebar`, `TicketPanel`, `ChatPanel`, `CustomerPanel`

## 4. Accessibility & Standards
- **Contrast**: WCAG AA compliant contrast ratio (minimum 4.5:1 for body text)
- **Focus Rings**: Accessible focus indicators (`focus-visible:ring-2 focus-visible:ring-primary`)
- **Transitions**: Smooth color and background transitions (`transition-colors duration-200`)

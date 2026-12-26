# Design: Zidan Labs

The locked system for `tugas-nilai` (Zidan Labs). Every page and app screen shares this token system and visual voice.

## System
- Genre: modern-minimal
- Shape of the first page: app screen (split auth entry + student/teacher workspace)
- Public pages: `panduan.html` (Banner + Interactive Index Switcher), `privacy.html` (Long Document)
- Celebration app screen: `ranking.html` (Rapor Wrapped 9:16 interactive story)
- Theme: brand (vibe: "refined botanical forest workspace, crisp lime signal")
- Axes: light-and-dark/grotesk-sans/chromatic-lime · posture: Restrained

## Tokens
`css/tokens.css` is the single source of truth. Core semantic roles:
```css
:root {
  --color-paper: oklch(96.8% 0.008 145);
  --color-paper-2: oklch(99.2% 0.004 145);
  --color-paper-3: oklch(93.5% 0.012 148);
  --color-ink: oklch(21% 0.032 155);
  --color-ink-2: oklch(34% 0.028 155);
  --color-muted: oklch(46% 0.024 155);
  --color-rule: oklch(85% 0.014 150);
  --color-rule-strong: oklch(61% 0.024 154);
  --color-border-field: oklch(56% 0.024 155);
  --color-accent: oklch(29% 0.052 158);
  --color-accent-ink: oklch(98% 0.006 145);
  --color-lime: oklch(90.5% 0.21 116);
  --color-lime-ink: oklch(21% 0.032 155);
  --color-focus: oklch(34% 0.095 156);
  --font-display: "Bricolage Grotesque", ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-body: "Bricolage Grotesque", ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-outlier: "Caveat", cursive;
  --radius-card: 14px;
  --radius-input: 10px;
  --radius-pill: 999px;
  --rule-hair: 1px;
  --shadow-card: 0 1px 3px oklch(20% 0.025 155 / 0.05), 0 1px 2px oklch(20% 0.025 155 / 0.04);
}
```
Dark mode overrides live in `css/tokens.css` (`@media (prefers-color-scheme: dark)` and `:root[data-tema="dark"]`) where `--color-paper` shifts to `oklch(17.5% 0.028 158)`, `--color-accent` shifts to calm pale sage `oklch(88% 0.042 148)` for readable buttons and links, `--color-lime` and `--color-focus` stay electric lime `oklch(90.5% 0.21 116)` for active signals, and `--color-rule-strong` (`oklch(55% 0.032 154)`) plus `--color-border-field` pass WCAG 1.4.11 (`>= 3.4:1`).

## Controls & Navigation
- Primary: solid `--color-accent` fill with `--color-accent-ink` label · `--radius-input` (10px) · 40px app / 44px touch target
- Secondary: transparent or `--color-paper-2` fill with 1px `--color-rule-strong` border · same radius and height
- Electric Lime (`--color-lime`): reserved for active navigation indicator, primary dark-mode actions, focus ring on dark, and urgent highlights
- Solo-teacher navigation: unified desktop sidebar with 2 clear groups (`Mengajar` and `Wali Kelas`, no workspace mode wall) and 5-slot mobile bottom bar (4 core tabs + `Lainnya` drawer)
- Running font weights capped at 3 (`400`, `600`, `800`)

## Motion
- Character: brisk and functional (`--dur-micro: 120ms`, `--dur-short: 220ms`, `--ease-out`), animating only `transform` and `opacity`; full `prefers-reduced-motion: reduce` fallback across every page.

## Exports
`css/tokens.css` in this project.

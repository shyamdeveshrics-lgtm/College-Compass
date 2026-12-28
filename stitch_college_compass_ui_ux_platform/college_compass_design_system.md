---
name: "College Compass — Editorial Academic Guidance"
description: "A warm, authoritative editorial design system pairing Deep Burgundy, Warm Cream, and Golden Yellow with Playfair Display headings and Inter body typography for College Compass."
---

## Overview

College Compass is a private college admission and counseling platform in Tamil Nadu, India, serving 12th-grade graduates and their parents. The design system conveys institutional trust, clarity, and warmth—combining editorial serif authority with structured, modern functional UI.

- **Brand Personality:** Premium, trustworthy, student-focused, welcoming, and reliable.
- **Design Style:** Editorial Corporate / Modern Academic — generous whitespace, warm cream content surfaces, deep burgundy structural anchors, crisp hairline borders, and restrained golden yellow accents for primary calls to action and key highlights.
- **Theme Polarity:** Light mode primary.

## Colors

The palette preserves the official College Compass brand colors—Deep Burgundy (`#690A27`), Warm Cream (`#FFF3D9`), Golden Yellow (`#FFB900`), White (`#FFFFFF`), and Dark Burgundy Text (`#32151D`)—paired with contrast-compliant neutral and semantic roles.

- **Deep Burgundy (`primary`):** Used for prominent brand headers, active navigation states, and authoritative structural surfaces.
- **Warm Cream (`surface-container-low` / `warm-cream`):** Used for welcoming content surfaces, sidebars, and elevated card backgrounds.
- **Golden Yellow (`accent` / `golden-yellow`):** Reserved for primary action highlights, key callouts, and brand badges. Always pair with Dark Burgundy Text (`#32151D`) for accessible contrast.
- **Dark Burgundy Text (`on-surface` / `dark-burgundy-text`):** Primary ink for headings and body copy on light and cream surfaces.
- **Semantic Roles:** Success, warning, and error colors communicate inquiry and authentication states exclusively.

```yaml
colors:
  deep-burgundy: "#690A27"
  warm-cream: "#FFF3D9"
  golden-yellow: "#FFB900"
  on-golden-yellow: "#32151D"
  dark-burgundy-text: "#32151D"
  accent: "#FFB900"
  on-accent: "#32151D"
  success: "#1C4F40"
  on-success: "#FFFFFF"
  success-container: "#C7FCE7"
  on-success-container: "#002118"
  warning: "#7C5800"
  on-warning: "#FFFFFF"
  warning-container: "#FFEED7"
  on-warning-container: "#271900"
  info: "#1E40AF"
  on-info: "#FFFFFF"
  info-container: "#DBEAFE"
  on-info-container: "#1E3A8A"
  light:
    primary: "#690A27"
    on-primary: "#FFFFFF"
    primary-container: "#832139"
    on-primary-container: "#FFFFFF"
    secondary: "#7C5800"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFB900"
    on-secondary-container: "#32151D"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F0"
    on-background: "#32151D"
    surface: "#FFF8F0"
    surface-dim: "#E4D9C0"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FFF3D9"
    surface-container: "#F9EDD3"
    surface-container-high: "#F3E7CE"
    surface-container-highest: "#EDE1C8"
    on-surface: "#32151D"
    surface-variant: "#F9DBDE"
    on-surface-variant: "#564244"
    outline: "#897174"
    outline-variant: "#DCC0C2"
    inverse-surface: "#32151D"
    inverse-on-surface: "#FFF3D9"
    inverse-primary: "#FFB2BC"
  navy-bg: "#0B1324"
  navy-surface: "#111C33"
  navy-surface-elevated: "#182642"
  navy-border: "#263859"
  navy-text: "#F1F5F9"
  navy-text-muted: "#94A3B8"
```

## Typography

Inspired by editorial architectural and construction showcases, typography pairs **Playfair Display** for large, confident section headings with **Inter** for crisp, legible body copy, forms, and tabular data. **JetBrains Mono** is available for reference IDs and usernames.

- **Headings (`font-headline`):** Playfair Display with tight tracking and balanced line-wrapping.
- **Body & UI (`font-body`):** Inter with comfortable `1.5`–`1.6` line-heights for readable descriptions and form labels.
- **Numbers:** Use `tabular-nums` on inquiry IDs, dates, and dashboard metrics.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Playfair Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **12-column Fluid Grid** inside a max-width `1360px` container on desktop, collapsing cleanly to a single-column stacked layout on mobile (`< 768px`) and a 2-column grid on tablet (`768px–1023px`).

- **App Shell:** Student and Admin portals use a persistent `260px` left sidebar on desktop (`lg:`) that collapses into a clean slide-over drawer on mobile/tablet, paired with a sticky top bar and generous main content padding (`24px` mobile, `32px` desktop).
- **Auth Layout:** Split editorial canvas on desktop (Deep Burgundy brand panel on the left, Warm Cream / White authentication card on the right), stacking cleanly on mobile.
- **Spacing Scale:** Built on an `8px` base unit (`4px` half-step for tight icon-label pairs).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast** (`surface` → `surface-container-low` → `surface-container-lowest`) and **1px hairline borders** (`outline-variant`) rather than heavy drop shadows.

- **Cards & Panels:** White (`surface-container-lowest`) or Warm Cream (`surface-container-low`) with `1px` `outline-variant` border and subtle, diffused ambient shadow (`0 2px 10px rgba(50, 21, 29, 0.05)`) on interactive hover or elevated modals.
- **No Glassmorphism or Neon:** Avoid backdrop blurs, heavy dark shadows, or decorative gradients.

## Shapes

Restrained, architectural corner radii that feel welcoming yet structured—never overly pill-heavy on cards.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

- **Inputs & Buttons:** `8px` (`rounded`)
- **Cards & Modals:** `12px` (`rounded-md`) or `16px` (`rounded-lg`)
- **Status Badges & Pills:** `9999px` (`rounded-full`)

## Motion & Micro-interaction

Motion is crisp, purposeful, and restrained. Interactive controls respond immediately; drawers and modals decelerate smoothly. Never animate layout properties (`width`, `height`, `top`, `left`); animate `transform`, `opacity`, and `color` only.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Warm, reassuring, clear, and authoritative—speaking directly to 12th-grade students and their parents making a major academic decision. Avoid hype, buzzwords ("Seamlessly", "Reimagine"), or invented statistics.
- **Capitalisation:** Title Case for primary page headings and navigation items; Sentence case for form labels, helper text, and body paragraphs.
- **Terminology:** Consistently use *Admission Inquiry* (not "Lead" or "Ticket"), *Counselor* (not "Agent"), *Private College* (not "School"), and *Account Category* (Student / Admin).
- **Button Labels:** Action-oriented verb phrases (*Sign In to Portal*, *Submit Admission Inquiry*, *Explore Colleges*).
- **Validation & States:** State clearly what went wrong and how to fix it (e.g., *"Please select Student or Admin before signing in."*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

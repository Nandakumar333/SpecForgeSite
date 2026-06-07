# SpecForge Landing Page

A high-fidelity, fully interactive landing page for **SpecForge** -- a spec-driven development platform that transforms a single prompt into a fully architected, deployed SaaS application.

**Status:** BETA -- June 2026 | **Version:** 2.0.0

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Page Sections](#page-sections)
- [Interactive Demo Pipeline](#interactive-demo-pipeline)
- [SaaS App Mockups](#saas-app-mockups)
- [Design System](#design-system)
- [Responsive Design](#responsive-design)
- [Deployment](#deployment)
- [Author](#author)
- [License](#license)

---

## Overview

This project is a static marketing and product showcase site for SpecForge. It goes beyond a traditional landing page by embedding a fully interactive, multi-step demo pipeline that simulates the entire SpecForge workflow -- from prompt input to live SaaS deployment -- complete with four functional SaaS application mockups that users can interact with directly in the browser.

The entire site is built with **zero dependencies** -- no frameworks, no bundlers, no package managers. Pure HTML, CSS, and JavaScript.

---

## Features

### Core Page Features

- **Custom Cursor System** -- Replaces the OS cursor with a custom emerald-green dot and trailing ring on desktop devices. Automatically falls back to native cursor on touch devices.
- **Scroll Reveal Animations** -- Sections fade in and slide up as the user scrolls, powered by `IntersectionObserver` with staggered delay classes.
- **7-Step Animated Timeline** -- Dynamically injected timeline illustrating the SpecForge workflow with per-step intersection-based animations.
- **Waitlist & VIP Ticket System** -- Multi-step animated signup form that generates a personalized VIP digital ticket pass with a randomized serial ID, queue position, SVG barcode, and a "Golden Ticket" discount banner. Includes confetti animation on submission.
- **Toast Notifications** -- Slide-up notifications in the bottom-right corner for user feedback throughout the experience.
- **Canvas Confetti** -- Full-screen particle animation with physics simulation (gravity, wind, tilt) triggered on waitlist signup.

### Interactive Demo Pipeline (7 Panels)

| Step | Panel | Description |
|------|-------|-------------|
| 0 | Prompt | Text input with 4 preset chips (CRM, PM, LMS, Billing) |
| 1 | Clarify | Architecture pattern, scale, and compliance Q&A selection |
| 2 | Spec Breakdown | Animated terminal log showing YAML spec generation for 7 specs with clickable spec cards and an inline editor modal |
| 3 | Stack Selection | 3x3 grid for Frontend, Backend, Database, Cache, and Streaming tech selection |
| 4 | Services | 8 microservices with individual/batch generation, animated terminal logs, and progress tracking |
| 5 | Deploy | Cloud provider selection with deploy config YAML preview |
| 6 | Live | Success screen with metrics, live URL, and button to open the live app demo |

### SaaS App Mockups (4 Apps)

| App | Key Features |
|-----|-------------|
| CRM Platform | Dashboard metrics, lead table, AI email composer with typewriter effect and tone selection |
| Kanban Board | HTML5 drag-and-drop cards, manual move buttons, add tasks modal, sprint burndown analytics |
| E-Learning Academy | Simulated video player with progress bar, interactive graded quiz, certificate unlocking on pass |
| Stripe Billing | Pricing tier selection, Stripe checkout modal with card form, payment processing simulation, transaction history |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Markup | HTML5 |
| Styling | CSS3 (Custom Properties, Grid, Flexbox, Animations) |
| Scripting | Vanilla JavaScript (ES5/ES6 mix, no modules) |
| Fonts | Google Fonts -- Clash Display, Cabinet Grotesk, JetBrains Mono |
| Build Tools | None -- zero build step |
| Dependencies | None -- zero external libraries |

---

## Project Structure

```
Static app/
├── index.html              # Main HTML page (all sections)
├── README.md               # This file
├── css/
│   ├── style.css           # Core layout, theme, components (~2,135 lines)
│   └── saas-apps.css       # Styles for SaaS app preview modals (~839 lines)
└── js/
    ├── utils.js            # Canvas confetti & toast notifications (~89 lines)
    ├── pipeline.js         # 7-step interactive demo pipeline engine (~599 lines)
    ├── saas-apps.js        # 4 interactive SaaS app mockups (~1,161 lines)
    └── main.js             # Entry point: cursor, scroll reveal, waitlist (~199 lines)
```

**Total:** ~5,460 lines across 7 files.

### Script Load Order

Scripts are loaded in a specific order due to global scope dependencies:

```
utils.js → pipeline.js → saas-apps.js → main.js
```

---

## Getting Started

No installation or build step is required. This is a purely static site.

### Option 1: Open Directly

Open `index.html` in any modern browser:

```bash
# macOS
open index.html

# Windows
start index.html

# Linux
xdg-open index.html
```

### Option 2: Local Development Server

Use any static file server for a more realistic experience:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve .

# PHP
php -S localhost:8000
```

Then navigate to `http://localhost:8000` in your browser.

### Requirements

- A modern web browser (Chrome, Firefox, Edge, Safari)
- Internet connection (for Google Fonts CDN only; the page is functional without it, just with fallback fonts)

---

## Page Sections

The page is composed of the following sections in DOM order:

1. **Navigation** -- Fixed header with logo, beta badge, nav links (Demo, Features, Pricing, GitHub), and a CTA button.
2. **Hero** -- Grid background with gradient orbs, headline, subtitle, CTA buttons, and a stats strip.
3. **How It Works** -- 7-step animated timeline dynamically injected via JavaScript.
4. **Interactive Demo** -- Browser-chrome container housing 7 tabbed panels simulating the SpecForge pipeline.
5. **Spec Editor Modal** -- Full-screen overlay for editing YAML specs with cascade rewrite support.
6. **SaaS Preview Modal** -- Full browser-chrome app preview with window controls (close, minimize, maximize).
7. **Minimized Dock Card** -- Floating restore button when the SaaS app preview is minimized.
8. **Features Bento Grid** -- 6 feature cards in a CSS grid bento layout.
9. **Pricing** -- 3-tier pricing cards (Starter $0/mo, Pro $49/mo, Team $149/mo).
10. **Testimonials** -- 3 quote cards with avatars.
11. **Waitlist** -- Signup form with VIP ticket pass generation.
12. **Footer** -- Logo, copyright, and links.

---

## Interactive Demo Pipeline

The demo pipeline is the centerpiece of the landing page. It simulates the full SpecForge workflow inside an interactive browser-chrome UI.

### State Management

Pipeline state is managed via a global `demoState` object that tracks:
- Current active panel index
- Generated specs and their content
- Selected stack choices
- Service generation progress
- Deployment configuration

### Spec Editor & Cascade Rewrite

Users can click on generated spec cards to open a YAML editor modal. Saving an edited spec triggers an animated **cascade rewrite** -- all downstream specs are re-compiled sequentially with visual status indicators, demonstrating SpecForge's spec-driven architecture.

### App Selection Logic

When the user completes the pipeline and clicks "Open Live App Demo", the system selects one of four SaaS app mockups based on keyword matching from the user's original prompt:

| Keywords | App |
|----------|-----|
| CRM, customer, sales, lead | CRM Platform |
| project, task, kanban, board | Kanban Board |
| learn, course, education, lms | E-Learning Academy |
| billing, payment, stripe, invoice | Stripe Billing |

---

## SaaS App Mockups

Each SaaS mockup is a fully interactive, self-contained application rendered inside a browser-chrome modal. All data is managed in-memory via the `appData` object and persists for the duration of the session.

### CRM Platform
- **Dashboard** -- Metric cards with key business indicators.
- **Contacts** -- Lead table with status indicators.
- **AI Outbox** -- AI-powered email composer with typewriter animation, tone selection (Professional, Friendly, Urgent), send functionality, and dispatched email history.
- **Settings** -- Configuration panel.

### Kanban Board
- **Task Board** -- Three-column (To Do, In Progress, Done) board with native HTML5 drag-and-drop API support and manual move buttons.
- **Add Tasks** -- Modal for creating custom task cards.
- **Analytics** -- Sprint burndown chart visualization.
- **Team** -- Team member overview.

### E-Learning Academy
- **Lessons** -- Simulated video player with play/pause toggle and progress bar.
- **Course Quiz** -- Interactive graded quiz with answer validation and scoring.
- **Certificates** -- Certificate unlocking based on quiz pass/fail results.

### Stripe Billing
- **Subscriptions** -- Pricing tier selection UI.
- **Checkout** -- Stripe-style checkout modal with card form fields and processing spinner animation.
- **Transactions** -- Payment history log with timestamps.

---

## Design System

### Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| Background (darkest) | `#050509` | Page background |
| Background (dark) | `#0c0c14` | Card backgrounds |
| Background (medium) | `#12121e` | Section backgrounds |
| Background (lighter) | `#1a1a2e` | Elevated surfaces |
| Emerald (primary accent) | `#00e5a0` | CTAs, highlights, cursor |
| Gold | `#f0c060` | Premium/VIP elements |
| Coral | `#ff6b6b` | Warnings, destructive actions |
| Blue | `#5b9cf6` | Informational elements |
| Purple | `#a78bfa` | Secondary accents |

### Typography

| Font | Usage |
|------|-------|
| Clash Display | Headings and display text |
| Cabinet Grotesk | Body text and UI elements |
| JetBrains Mono | Code blocks, terminal output, monospace elements |

### CSS Animations

The site uses several named keyframe animations:

- `breathe` -- Subtle scaling pulse for ambient elements
- `pulse` -- Opacity-based pulsing
- `blink` -- Cursor blink effect for terminal simulations
- `spin` -- 360-degree rotation for loading spinners
- `popIn` -- Scale + fade entrance
- `fadeIn` -- Opacity fade entrance
- `bounce` -- Vertical bounce effect
- `pulse-glow` -- Box-shadow glow pulsing

### Spacing & Radius

- Border radius tokens: `--r: 14px` (standard), `--r2: 20px` (large)
- Custom scrollbar styling with matching dark theme

---

## Responsive Design

The site is responsive with a primary breakpoint at **768px**:

### Desktop (> 768px)
- Full navigation with visible links
- Multi-column grid layouts
- Custom cursor enabled
- Side-by-side content arrangements

### Mobile (<= 768px)
- Navigation links hidden (simplified header)
- Grids collapse to single column
- Native cursor (custom cursor disabled)
- Adjusted font sizes and spacing
- Touch-optimized interactions

---

## Deployment

This is a zero-build static site. Deploy by copying the project files to any static hosting provider:

### Static Hosting Options

| Provider | Method |
|----------|--------|
| **GitHub Pages** | Push to a `gh-pages` branch or configure from `main` |
| **Netlify** | Drag-and-drop the folder or connect the Git repo |
| **Vercel** | Import the Git repo with zero config |
| **AWS S3** | Upload files to an S3 bucket with static hosting enabled |
| **Cloudflare Pages** | Connect the Git repo |

### File Checklist

Ensure the following files are included in deployment:

```
index.html
css/style.css
css/saas-apps.css
js/utils.js
js/pipeline.js
js/saas-apps.js
js/main.js
```

No environment variables, server configuration, or build commands are needed.

---

## Author

**Nandakumar K.**
- GitHub: [Nandakumar333](https://github.com/Nandakumar333)
- Repository: [SpecForge](https://github.com/Nandakumar333/SpecForge)

---

## License

This project does not currently include a license file. All rights reserved by the author unless otherwise specified.

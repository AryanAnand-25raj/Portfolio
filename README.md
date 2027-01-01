# Aryan Anand — Developer Portfolio

[![Fork this repository](https://img.shields.io/badge/Fork_this_repo-246B50?style=for-the-badge&logo=github&logoColor=white)](https://github.com/AryanAnand-25raj/Portfolio/fork) [![Star this repository](https://img.shields.io/badge/%E2%98%85_Star_this_repo-FFD166?style=for-the-badge&labelColor=24292F)](https://github.com/AryanAnand-25raj/Portfolio)

**Building your own version?** Please fork this repository, click **Star** at the top of the original GitHub page, then [clone your fork](#installation--local-development).

My developer portfolio opens with a scroll through a mountain lake and six rooms in a Japanese residence. Beyond the lake, you can explore my projects, skills and learning journey, or send me an inquiry.

[Visit the live portfolio](https://aryan-anand.vercel.app) · [Website preview](#website-preview) · [Getting started](#getting-started)

[![Aryan Anand Portfolio — 3D Lake and Torii Welcome (Dusk)](docs/screenshots/welcome-dusk.jpg)](https://aryan-anand.vercel.app)

---

## Website Preview

| Lake Welcome (Dawn) | Japanese Residence — The Armory |
| :---: | :---: |
| ![Lake Welcome Dawn](docs/screenshots/welcome-dawn.jpg) | ![Japanese Residence Interior](docs/screenshots/residence-armory.jpg) |

| Editorial Hero & Interactive Water | About & 3D Portrait |
| :---: | :---: |
| ![Editorial Portfolio Hero](docs/screenshots/portfolio-hero.jpg) | ![About Section and Portrait](docs/screenshots/about-portrait.jpg) |

| Selected Projects Deck | Inside My Projects |
| :---: | :---: |
| ![Selected Projects Deck](docs/screenshots/selected-projects.jpg) | ![Inside My Projects](docs/screenshots/projects-showcase.jpg) |

| Technical Skills (Dark Mode) | Learning Journey (Dark Mode) |
| :---: | :---: |
| ![Technical Skills Dark Mode](docs/screenshots/skills-dark.jpg) | ![Learning Journey Dark Mode](docs/screenshots/learning-journey.jpg) |

| [Contact inquiry form](https://aryan-anand.vercel.app/#contact) | [SynthTrace showcase](https://aryan-anand.vercel.app/synthtrace) |
| :---: | :---: |
| ![Contact Inquiry Dialog](docs/screenshots/contact-dialog.jpg) | ![SynthTrace Product Showcase](docs/screenshots/synthtrace-showcase.jpg) |

---

## Contact delivery

Open Contact using the fingerprint button or `#contact`. The form posts to `/api/contact`. Set both server-only variables in `.env.local` for local use and in the deployment environment for production. Restart the server after changing them.

- `RESEND_API_KEY` — a sending key from [Resend](https://resend.com/api-keys).
- `CONTACT_FROM` — use `Aryan Anand Portfolio <onboarding@resend.dev>` to test with the Resend account email. For other recipients, use a sender on a [verified domain](https://resend.com/domains).

The server sends portfolio inquiries to the owner address in `PORTFOLIO_DATA.personal.email`. Each notification includes a branded HTML layout, plain text, a direct reply address and a reference in the subject. The visitor receives confirmation only when Resend accepts the message. Acceptance does not guarantee inbox delivery.

### Local inbox

On a persistent Node server the route saves each valid inquiry to SQLite before requesting email delivery. It uses `~/.aryan-portfolio/inquiries.sqlite` under the server account. Set `CONTACT_DB_PATH` to use a different private, writable file outside the public directory. Protect and back up this file because it contains names, addresses and messages. Use the same account and path for the server and the following read-only commands.

- `npm run inbox` lists references, UTC timestamps, topics and send status.
- `npm run inbox -- AA-12345678` displays the full inquiry for a reference.
- `npm run test:contact` checks the route with disposable storage and a simulated provider. It does not send mail.

If email fails, the form keeps the draft and offers a retry or a mail app link. An unchanged retry reuses the inquiry ID. The local inbox distinguishes failed attempts from provider acceptance. It does not automatically resubmit failed mail.

A deployment uses its own filesystem. It cannot write to the SQLite database on your laptop. On Vercel, the handler skips local storage and uses email alone. On another server with an unavailable database, the handler logs a storage warning and still attempts email delivery.

## Key Features

- **Lake welcome** (`src/components/intro/welcome.tsx`) — Scroll through Intro, About, Skills and Journey, then visit the six contact rooms. Scroll beyond the mountain lake to enter Home. Skip to portfolio is always available. Reduced motion makes navigation immediate.
- **Landscape** (`src/components/intro/landscape.ts`) — A Three.js camera passes through the torii and approaches the house. A second camera renders reflections on the lake and floor. The [dawn and dusk artwork](docs/welcome-artwork.md) is composed at 3840 × 2160. The canvas scales with the display up to that resolution. Static posters keep the tour navigable during loading and on devices without WebGL 2.
- **House** (`src/components/intro/residence.ts`) — Sliding screens reveal a samurai display and contact links. The address, location and social links come from `src/data/portfolio-data.ts`.
- **Interactive water** (`src/components/intro/water.tsx`) — The Water control switches between the portfolio hero and the full page, saving the choice locally.
- **Background-Free 3D Movable & Pop-Up Portrait (`src/components/ui/movable-3d-portrait.tsx`)**: Frameless transparent portrait cutout (`public/assets/profile-cutout.png`) featuring Z-depth parallax, cursor 3D tilt, pointer/touch drag movement, keyboard arrow nudging, and a click-to-open top-layer `<dialog>` 3D pop-up stage.
- **Persistent Floating Navigation (`src/components/navbar/ios-navbar.tsx`)**: Always-visible top glass capsule navbar with scroll-progress hairline, active section tracking, smooth mobile drawer, and progressive **Navigation API** (`event.intercept()`) support with `hashchange`/`popstate` fallback.
- **Dual-Mode Design Token System (`src/app/globals.css`, `tailwind.config.js`)**: Centralized RGB CSS custom properties supporting OS `prefers-color-scheme` detection, `localStorage` persistence, and **View Transitions API** (`document.startViewTransition()`) switching.
- **Interactive Project Showcase (`src/components/projects/projects-section.tsx`)**:
  - Live debounced search, category tabs, multi-tag filtering, dynamic sorting, and local `localStorage` bookmarking synchronized with `URLSearchParams`.
  - Native top-layer `<dialog>` case studies with keyboard (`ArrowLeft`/`ArrowRight`) and touch-swipe stepping, **Copy Link**, and **Web Share API** (`navigator.share()`) support.
  - Standalone interactive product showcase route at `/synthtrace` (`src/app/synthtrace/page.tsx`).
- **Server-Cached GitHub Repository Sync (`src/app/api/github/repos/route.ts`, `src/components/projects/github-activity-feed.tsx`)**: Cached Next.js Route Handler (`revalidate: 1800`) with `AbortController` timeouts, `localStorage` caching, and automatic fallback to verified repository snapshots when unauthenticated GitHub API rate limits apply.
- **Contact** (`src/components/contact/contact-section.tsx`) supports drafts, animated form and receipt states, reduced motion, social profiles and a local SQLite inbox.
- **Performance, Security & PWA (`public/manifest.webmanifest`, `public/sw.js`)**: Honors `prefers-reduced-motion: reduce`, pauses hidden-tab Canvas animation (`visibilitychange`), throttles scroll/resize handlers, sanitizes dynamic strings/URLs (`src/lib/sanitize.ts`), and registers a production Service Worker (`src/components/providers/sw-register.tsx`).

---

## Color System

| Semantic Token | Light Mode | Dark Mode | Role |
| :--- | :--- | :--- | :--- |
| `--rgb-canvas` (`bg-canvas`) | `#F7F5F0` | `#141513` | Main page & hero background |
| `--rgb-surface` (`bg-surface`) | `#FFFFFF` | `#1D1F1C` | Cards & interactive containers |
| `--rgb-surface-alt` (`bg-surface-alt`) | `#EFECE6` | `#272A25` | Elevated chips & secondary panels |
| `--rgb-text-primary` (`text-ink`) | `#20211F` | `#F0EFEA` | Primary headings & titles |
| `--rgb-text-secondary` (`text-ink-secondary`) | `#5F5F5B` | `#AAA9A2` | Body copy & descriptions |
| `--rgb-border` (`border-hairline`) | `#E4E1DA` | `#30312D` | Structural borders & dividers |
| `--rgb-brand` (`bg-brand` / `text-brand`) | `#426B55` | `#9DBFA9` | Primary CTA buttons & brand accent |
| `--rgb-brand-highlight` (`text-brand-highlight`) | `#61758A` | `#9FB2C4` | Links & secondary highlights |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js `15.1.7` (App Router), React `19.0.0`, TypeScript `5.7.3` |
| **Styling & Motion** | Tailwind CSS `3.4.17`, CSS Custom Properties, Framer Motion `12.4.7`, `@starting-style` |
| **Web Platform APIs** | View Transitions API, Navigation API, Popover API (`"auto"` & `"hint"`), Native `<dialog>`, Web Share API, Clipboard API, Speculation Rules, Service Worker |
| **Tooling & Icons** | ESLint (`eslint-config-next`), Lucide React `0.475.0`, `clsx`, `tailwind-merge` |

---

## Project Structure

```text
.
├── docs/
│   ├── screenshots/            # Portfolio & /synthtrace README preview screenshots
│   └── welcome-artwork.md      # 4K dawn/dusk lake & residence artwork notes
├── public/
│   ├── assets/                 # Profile photo, transparent cutout PNG & project imagery
│   ├── favicon.svg             # Monogram vector icon
│   ├── manifest.webmanifest    # PWA web app manifest
│   └── sw.js                   # Production stale-while-revalidate Service Worker
├── src/
│   ├── app/
│   │   ├── api/github/repos/   # Cached GitHub sync API route with snapshot fallback
│   │   ├── synthtrace/         # Standalone SynthTrace product showcase route
│   │   ├── globals.css         # Dual-mode tokens, @view-transition & dialog/popover rules
│   │   ├── layout.tsx          # Root metadata, providers & viewport configuration
│   │   ├── not-found.tsx       # Theme-aware 404 page
│   │   └── page.tsx            # Entry stage & main portfolio sections
│   ├── components/
│   │   ├── background/         # Theme-reactive interactive particle canvas
│   │   ├── contact/            # Validated contact form, drafts & social profiles
│   │   ├── intro/              # Lake, torii, house and interactive water
│   │   ├── navbar/             # Persistent floating glass navbar & mobile menu
│   │   ├── projects/           # Filterable project gallery, <dialog> modal & GitHub sync
│   │   ├── providers/          # MotionConfig, ToastProvider, SpeculationRules & SwRegister
│   │   ├── sections/           # About, Tech Stack, Learning Journey & Achievements
│   │   ├── synthtrace/         # SynthTrace UI showcase modules
│   │   └── ui/                 # Movable3DPortrait, MagneticWrapper & social SVG icons
│   ├── context/                # Dual-mode ThemeProvider with localStorage sync
│   ├── data/                   # Verified portfolio content, projects & credentials
│   └── lib/                    # Motion variants, sanitization & Web Platform utilities
├── next.config.mjs
├── tailwind.config.js
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** 22.13+ with built-in SQLite support (Node 24 recommended)
- **npm** (bundled with Node.js)

### Installation & Local Development

1. **Fork** the [Portfolio repository](https://github.com/AryanAnand-25raj/Portfolio/fork) into your GitHub account. Keep the repository name `Portfolio` for the commands below.
2. **Star** the [original repository](https://github.com/AryanAnand-25raj/Portfolio) using the **Star** button at the top of the page.
3. **Clone your fork** by replacing `YOUR-USERNAME` with your GitHub username.

```bash
git clone https://github.com/YOUR-USERNAME/Portfolio.git
cd Portfolio
git remote add upstream https://github.com/AryanAnand-25raj/Portfolio.git
```

Your fork is now `origin`. The original project is `upstream`, so you can fetch future updates with `git fetch upstream`.

### Run the portfolio

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional Environment Variables

To increase the live GitHub API rate limit for `/api/github/repos` in production deployments (e.g., Vercel), configure:

```env
GITHUB_TOKEN=your_github_personal_access_token
```

If omitted or rate-limited, `/api/github/repos` automatically serves verified repository snapshots without errors.

### Verification & Production Build

```bash
# Type check (including unused locals/parameters)
npx tsc --noEmit --noUnusedLocals --noUnusedParameters

# Run ESLint with zero warnings allowed
npm run lint

# Build for production & start server
npm run build
npm run start
```

---

## Progressive Enhancement & Fallbacks

- **View Transitions & Navigation**: Uses `document.startViewTransition()` and `window.navigation` where supported (`prefers-reduced-motion: no-preference`), falling back cleanly to standard state updates and `hashchange`/`popstate`.
- **Top-Layer Controls**: Pairs native `<dialog>` and `popover="auto"`/`"hint"` (`commandfor` + `popoverTarget`) with React fallback state on older browsers.
- **Sharing & Scheduling**: Uses `navigator.share()` with clipboard fallback, and `scheduler.yield()` with `setTimeout(..., 0)` fallback.

---

## Connect

- **GitHub:** [github.com/AryanAnand-25raj](https://github.com/AryanAnand-25raj)
- **LinkedIn:** [linkedin.com/in/aryan-anand-1837082a0](https://www.linkedin.com/in/aryan-anand-1837082a0/)
- **X (Twitter):** [x.com/Anand_Aryan25](https://x.com/Anand_Aryan25)
- **Threads:** [threads.com/@anand_aryan_25](https://www.threads.com/@anand_aryan_25)
- **Instagram:** [instagram.com/Anand_Aryan25](https://www.instagram.com/Anand_Aryan25)
- **Email:** [anandaryan406@gmail.com](mailto:anandaryan406@gmail.com)

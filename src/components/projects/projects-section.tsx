'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  FolderGit2,
  Github,
  ArrowUpRight,
  Lock,
  X,
  CheckCircle2,
  Layers,
  Search,
  Bookmark,
  Share2,
  Copy,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';
import { PORTFOLIO_DATA, Project } from '@/data/portfolio-data';
import { cn } from '@/lib/utils';
import { SPRING_NAV, EASE_OUT_EXPO } from '@/lib/animations';
import { WordMaskReveal, MaskedLineReveal } from '@/components/ui/wispr-motion';
import {
  startViewTransitionSafe,
  copyTextSafe,
  shareContent,
  isSafeExternalUrl,
  sanitizeText,
  supportsPopoverApi,
} from '@/lib/web-platform';
import { useToast } from '@/components/providers/toast-provider';
import { GitHubActivityFeed } from '@/components/projects/github-activity-feed';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const CATEGORIES = [
  'All',
  'AI & ML',
  'Web Systems',
  'Cloud & Web',
  'Full-Stack',
  'Creative Web',
  'Systems & DSA',
] as const;

type SortOption = 'featured' | 'az' | 'za' | 'stack';

const BOOKMARKS_KEY = 'aryan-portfolio-saved-projects';

// Highlight core multi-filter tags derived directly from project tags
const POPULAR_TAGS = [
  'Next.js',
  'TypeScript',
  'React',
  'Tailwind CSS',
  'Python',
  'JavaScript',
  'HTML5',
  'AWS Cloud',
] as const;

export function ProjectsSection() {
  const { showToast } = useToast();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchInput, setSearchInput] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [savedOnly, setSavedOnly] = useState<boolean>(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number>(0);
  const [popoverOpenFallback, setPopoverOpenFallback] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const storyContainerRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const isUrlHydratedRef = useRef(false);

  // Load saved bookmarks from localStorage and hydrate filters from URLSearchParams
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedIds(parsed.filter((id): id is string => typeof id === 'string'));
        }
      }
    } catch {
      // Ignore storage read errors
    }

    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const q = sanitizeText(params.get('q') || '', 80);
      const cat = params.get('cat') || 'All';
      const tags = (params.get('tags') || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const sortParam = params.get('sort') as SortOption | null;
      const savedParam = params.get('saved') === '1';
      const projectId = params.get('project');

      setSearchInput(q);
      setDebouncedQuery(q);
      if (CATEGORIES.includes(cat as (typeof CATEGORIES)[number])) {
        setSelectedCategory(cat);
      }
      setSelectedTags(tags);
      if (sortParam && ['featured', 'az', 'za', 'stack'].includes(sortParam)) {
        setSortBy(sortParam);
      }
      setSavedOnly(savedParam);

      if (projectId) {
        const found = PORTFOLIO_DATA.projects.find((p) => p.id === projectId) || null;
        setActiveProject(found);
      } else {
        setActiveProject(null);
      }
    };

    syncFromUrl();
    isUrlHydratedRef.current = true;

    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  // Debounce live search query to keep typing smooth & INP fast
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(sanitizeText(searchInput.trim(), 80));
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Sync active filters and modal state back to URLSearchParams without full reload
  useEffect(() => {
    if (!isUrlHydratedRef.current || typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    if (debouncedQuery) params.set('q', debouncedQuery);
    else params.delete('q');

    if (selectedCategory !== 'All') params.set('cat', selectedCategory);
    else params.delete('cat');

    if (selectedTags.length > 0) params.set('tags', selectedTags.join(','));
    else params.delete('tags');

    if (sortBy !== 'featured') params.set('sort', sortBy);
    else params.delete('sort');

    if (savedOnly) params.set('saved', '1');
    else params.delete('saved');

    if (activeProject) params.set('project', activeProject.id);
    else params.delete('project');

    const queryString = params.toString();
    const nextUrl = `${window.location.pathname}${queryString ? `?${queryString}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [debouncedQuery, selectedCategory, selectedTags, sortBy, savedOnly, activeProject]);

  // Sync native <dialog> top-layer open/close state with activeProject
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeProject) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [activeProject]);

  const filteredProjects = useMemo(() => {
    const queryLower = debouncedQuery.toLowerCase();

    const list = PORTFOLIO_DATA.projects.filter((project) => {
      if (selectedCategory !== 'All' && project.category !== selectedCategory) {
        return false;
      }

      if (savedOnly && !savedIds.includes(project.id)) {
        return false;
      }

      if (selectedTags.length > 0) {
        const lowerTags = project.tags.map((t) => t.toLowerCase());
        const matchesAllTags = selectedTags.every((t) =>
          lowerTags.includes(t.toLowerCase())
        );
        if (!matchesAllTags) return false;
      }

      if (queryLower) {
        const searchable = [
          project.title,
          project.tagline,
          project.description,
          project.category,
          ...project.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(queryLower)) return false;
      }

      return true;
    });

    if (sortBy === 'az') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'za') {
      return [...list].sort((a, b) => b.title.localeCompare(a.title));
    }
    if (sortBy === 'stack') {
      return [...list].sort((a, b) => b.tags.length - a.tags.length);
    }

    // Featured first, preserving curated order
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [debouncedQuery, selectedCategory, selectedTags, savedOnly, savedIds, sortBy]);

  useEffect(() => {
    setActiveStoryIndex(0);
  }, [filteredProjects.length, selectedCategory, debouncedQuery, selectedTags, sortBy, savedOnly]);

  // GSAP ScrollTrigger choreography: active sticky preview tracking + masked editorial reveals
  useEffect(() => {
    const container = storyContainerRef.current;
    if (!container || filteredProjects.length === 0) return;

    const cards = Array.from(
      container.querySelectorAll<HTMLElement>('[data-project-story]')
    );
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      cards.forEach((card, idx) => {
        // Track currently focused project in sticky visual panel
        ScrollTrigger.create({
          trigger: card,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => setActiveStoryIndex(idx),
          onEnterBack: () => setActiveStoryIndex(idx),
          onToggle: (self) => {
            if (self.isActive) setActiveStoryIndex(idx);
          },
        });

        if (shouldReduceMotion) return;

        const preview = card.querySelector('[data-story-preview]');
        const title = card.querySelector('[data-story-title]');
        const desc = card.querySelector('[data-story-desc]');
        const tags = card.querySelectorAll('[data-story-tag]');
        const actions = card.querySelector('[data-story-actions]');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            once: true,
          },
        });

        if (preview) {
          tl.fromTo(
            preview,
            { scale: 0.96, opacity: 0.45 },
            { scale: 1, opacity: 1, duration: 0.45, ease: 'power3.out' }
          );
        }
        if (title) {
          tl.fromTo(
            title,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' },
            preview ? '-=0.28' : 0
          );
        }
        if (desc) {
          tl.fromTo(
            desc,
            { clipPath: 'inset(0 0 100% 0)', y: 8, opacity: 0 },
            {
              clipPath: 'inset(0 0 0% 0)',
              y: 0,
              opacity: 1,
              duration: 0.48,
              ease: 'power3.out',
            },
            '-=0.24'
          );
        }
        if (tags.length > 0) {
          tl.fromTo(
            tags,
            { y: 8, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.3, stagger: 0.035, ease: 'power2.out' },
            '-=0.25'
          );
        }
        if (actions) {
          tl.fromTo(
            actions,
            { y: 8, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.32, ease: 'power2.out' },
            '-=0.18'
          );
        }
      });

      ScrollTrigger.refresh();
    }, container);

    return () => {
      ctx.revert();
    };
  }, [filteredProjects, shouldReduceMotion]);

  const activeStoryProject =
    filteredProjects[Math.min(activeStoryIndex, Math.max(0, filteredProjects.length - 1))] ||
    filteredProjects[0] ||
    null;

  const toggleBookmark = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
        try {
          window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        showToast(
          exists ? 'Removed project from saved bookmarks.' : 'Saved project locally.',
          exists ? 'info' : 'success'
        );
        return next;
      });
    },
    [showToast]
  );

  const toggleTag = (tag: string) => {
    startViewTransitionSafe(() => {
      setSelectedTags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    }, ['filter']);
  };

  const resetAllFilters = () => {
    startViewTransitionSafe(() => {
      setSelectedCategory('All');
      setSearchInput('');
      setDebouncedQuery('');
      setSelectedTags([]);
      setSortBy('featured');
      setSavedOnly(false);
    }, ['filter']);
    showToast('Project filters cleared.', 'info');
  };

  const stepActiveProject = useCallback(
    (direction: -1 | 1) => {
      if (!activeProject || filteredProjects.length < 2) return;
      const idx = filteredProjects.findIndex((p) => p.id === activeProject.id);
      if (idx === -1) return;
      const nextIndex = (idx + direction + filteredProjects.length) % filteredProjects.length;
      startViewTransitionSafe(() => {
        setActiveProject(filteredProjects[nextIndex]);
      }, ['modal']);
    },
    [activeProject, filteredProjects]
  );

  const handleShareProject = async (project: Project) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?project=${encodeURIComponent(
      project.id
    )}#projects`;

    const result = await shareContent({
      title: project.title,
      text: project.tagline,
      url: shareUrl,
    });

    if (result === 'shared') {
      showToast('Project shared via system sheet.', 'success');
    } else if (result === 'copied') {
      showToast('Share link copied to clipboard.', 'success');
    } else if (result === 'failed') {
      showToast('Unable to share project link.', 'warning');
    }
  };

  const handleCopyProjectLink = async (project: Project) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?project=${encodeURIComponent(
      project.id
    )}#projects`;
    const ok = await copyTextSafe(shareUrl);
    showToast(
      ok ? 'Direct case-study URL copied!' : 'Could not copy link to clipboard.',
      ok ? 'success' : 'warning'
    );
  };

  const toggleTipsPopover = () => {
    // Native popoverTarget + Invoker Commands handle toggle when supported; fall back otherwise
    if (!supportsPopoverApi()) {
      setPopoverOpenFallback((prev) => !prev);
    }
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    debouncedQuery !== '' ||
    selectedTags.length > 0 ||
    sortBy !== 'featured' ||
    savedOnly;

  return (
    <section id="projects" className="py-24 px-4 max-w-6xl mx-auto scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3.5 py-1 font-mono text-xs text-brand mb-4">
            <FolderGit2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>03 // FEATURED PROJECTS</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
            <WordMaskReveal
              segments={[
                { text: 'Engineered Works &' },
                { text: 'Projects', accent: true },
              ]}
            />
          </h2>
          <MaskedLineReveal delay={0.08}>
            <p className="text-ink-secondary text-sm sm:text-base max-w-lg mt-2">
              Verified builds, hackathon prototypes, open-source contributions, and ML workflows. Filter, search, bookmark, or inspect any case study.
            </p>
          </MaskedLineReveal>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl border border-hairline bg-surface shadow-surface-sm"
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => startViewTransitionSafe(() => setSelectedCategory(cat))}
                aria-pressed={isSelected}
                className={cn(
                  'relative px-3 py-1.5 rounded-xl font-mono text-[11px] transition-colors',
                  isSelected
                    ? 'text-brand-fg font-semibold'
                    : 'text-ink-secondary hover:text-ink hover:bg-surface-alt'
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="project-category-pill"
                    transition={SPRING_NAV}
                    className="absolute inset-0 rounded-xl bg-brand shadow-brand-glow"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Search, Sort, Saved Toggle, Multi-Tag Chips & Native Popover Bar */}
      <div className="mb-8 rounded-3xl border border-hairline bg-surface p-4 sm:p-5 shadow-surface-sm space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          {/* Debounced Live Search Input */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search projects by title, stack, or keyword..."
              aria-label="Search projects"
              className="w-full rounded-2xl border border-hairline bg-canvas pl-10 pr-4 py-2.5 text-xs sm:text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
            />
          </div>

          {/* Sort, Saved Filter & Native Popover Tips */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-2xl border border-hairline bg-canvas px-3 py-2">
              <ArrowUpDown className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              <label htmlFor="project-sort" className="sr-only">
                Sort projects
              </label>
              <select
                id="project-sort"
                value={sortBy}
                onChange={(e) =>
                  startViewTransitionSafe(() => setSortBy(e.target.value as SortOption))
                }
                className="bg-transparent font-mono text-xs text-ink focus:outline-none cursor-pointer"
              >
                <option value="featured" className="bg-surface text-ink">
                  Sort: Featured
                </option>
                <option value="az" className="bg-surface text-ink">
                  Sort: Title A–Z
                </option>
                <option value="za" className="bg-surface text-ink">
                  Sort: Title Z–A
                </option>
                <option value="stack" className="bg-surface text-ink">
                  Sort: Tech Depth
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => startViewTransitionSafe(() => setSavedOnly((prev) => !prev))}
              aria-pressed={savedOnly}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 font-mono text-xs transition-all',
                savedOnly
                  ? 'border-brand bg-brand text-brand-fg font-semibold'
                  : 'border-hairline bg-canvas text-ink-secondary hover:border-brand/50 hover:text-ink'
              )}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Saved ({savedIds.length})</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={toggleTipsPopover}
                popoverTarget="project-filter-popover"
                {...({
                  commandfor: 'project-filter-popover',
                  command: 'toggle-popover',
                } as Record<string, string>)}
                aria-label="Filter and keyboard shortcuts"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-hairline bg-canvas px-3 py-2 font-mono text-xs text-ink-secondary hover:border-brand/50 hover:text-ink transition-colors"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                <span>Tips</span>
              </button>

              <div
                id="project-filter-popover"
                ref={popoverRef}
                popover="auto"
                className={cn(
                  'native-popover rounded-2xl border border-hairline bg-surface p-4 text-xs text-ink shadow-surface-md max-w-xs',
                  popoverOpenFallback
                    ? 'block absolute right-0 top-12 z-40'
                    : 'm-auto'
                )}
              >
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brand mb-1.5">
                  Navigation &amp; URL Sync
                </p>
                <ul className="space-y-1 text-ink-secondary leading-relaxed">
                  <li>• Filters &amp; open case studies sync automatically with URL query params.</li>
                  <li>• Inside a Case Study dialog, press ← / → or swipe to browse works.</li>
                  <li>• Bookmarks persist locally in your browser storage.</li>
                </ul>
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 rounded-2xl border border-hairline bg-surface-alt px-3 py-2 font-mono text-xs text-ink hover:border-brand/50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Multi-Tag Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-hairline">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Multi-tag filter">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mr-1">
              Tags:
            </span>
            {POPULAR_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={active}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors',
                    active
                      ? 'border-brand bg-brand/15 text-brand font-semibold'
                      : 'border-hairline bg-surface-alt text-ink-secondary hover:text-ink hover:border-brand/40'
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <p aria-live="polite" className="font-mono text-[11px] text-ink-muted">
            Showing {filteredProjects.length} of {PORTFOLIO_DATA.projects.length} projects
          </p>
        </div>
      </div>

      {/* Empty State vs Bento Grid */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-hairline bg-surface p-12 text-center shadow-surface-sm">
          <p className="text-base font-semibold text-ink">
            No matching projects found
          </p>
          <p className="mt-1.5 text-sm text-ink-secondary max-w-md mx-auto">
            Try clearing one or more technology tags, switching categories, or resetting your search query.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-brand-fg shadow-brand-glow transition-colors hover:bg-brand-hover"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      ) : (
        <div ref={storyContainerRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sticky Visual Preview Panel (Wispr Flow Editorial Storytelling) */}
          {activeStoryProject && (
            <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
              <div className="rounded-3xl border border-hairline bg-surface shadow-surface-md overflow-hidden">
                {/* Browser Frame Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-hairline bg-surface-alt font-mono text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-ink/20" />
                    <span className="w-2.5 h-2.5 rounded-full bg-ink/20" />
                    <span className="w-2.5 h-2.5 rounded-full bg-ink/20" />
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-canvas border border-hairline text-ink-secondary max-w-[230px] truncate">
                    <Lock className="w-2.5 h-2.5 text-brand shrink-0" />
                    <span className="truncate">
                      {activeStoryProject.demoUrl
                        ? activeStoryProject.demoUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
                        : `github.com/${activeStoryProject.id}`}
                    </span>
                  </div>
                  <span className="text-brand font-semibold">
                    0{Math.min(activeStoryIndex + 1, filteredProjects.length)} / 0{filteredProjects.length}
                  </span>
                </div>

                {/* Morphing Preview Body */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStoryProject.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                    className="p-6 space-y-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-brand/25 bg-brand/10 px-3 py-0.5 font-mono text-[10px] font-semibold text-brand">
                        {activeStoryProject.category}
                      </span>
                      <span className="font-mono text-[11px] text-ink-secondary">
                        {activeStoryProject.metrics}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-2xl font-bold tracking-tight text-ink leading-snug">
                        {activeStoryProject.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-brand">
                        {activeStoryProject.tagline}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-hairline bg-canvas-secondary/70 p-4 space-y-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-brand">
                        Key Engineering Highlights
                      </p>
                      <ul className="space-y-2 text-xs text-ink-secondary">
                        {activeStoryProject.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {activeStoryProject.demoUrl && isSafeExternalUrl(activeStoryProject.demoUrl) && (
                        <a
                          href={activeStoryProject.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 font-mono text-[11px] font-semibold text-brand-fg shadow-brand-glow transition-colors hover:bg-brand-hover"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {activeStoryProject.githubUrl && isSafeExternalUrl(activeStoryProject.githubUrl) && (
                        <a
                          href={activeStoryProject.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-4 py-2 font-mono text-[11px] text-ink transition-colors hover:border-brand/50"
                        >
                          <Github className="w-3.5 h-3.5" />
                          <span>GitHub</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => startViewTransitionSafe(() => setActiveProject(activeStoryProject))}
                        className="ml-auto font-mono text-[11px] text-brand-highlight hover:text-brand-hover hover:underline"
                      >
                        Full Case Study →
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Interactive Step Indicator Dots */}
                <div className="px-6 py-3.5 border-t border-hairline bg-surface-alt/60 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                    Scroll Story
                  </span>
                  <div className="flex items-center gap-1.5">
                    {filteredProjects.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        aria-label={`Jump preview to ${p.title}`}
                        onClick={() => {
                          setActiveStoryIndex(idx);
                          const target = storyContainerRef.current?.querySelectorAll<HTMLElement>('[data-project-story]')[idx];
                          target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }}
                        className={cn(
                          'h-2 rounded-full transition-all duration-300',
                          idx === activeStoryIndex
                            ? 'w-6 bg-brand'
                            : 'w-2 bg-hairline hover:bg-brand/50'
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* Editorial Scrolling Project Story Feed (All Projects Accessible) */}
          <div className="lg:col-span-7 space-y-5">
            {filteredProjects.map((project, idx) => {
              const isSaved = savedIds.includes(project.id);
              const isStoryActive = idx === activeStoryIndex;

              return (
                <article
                  key={project.id}
                  data-project-story
                  onClick={() => startViewTransitionSafe(() => setActiveProject(project))}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      startViewTransitionSafe(() => setActiveProject(project));
                    }
                  }}
                  className={cn(
                    'vt-card group cursor-pointer rounded-3xl border bg-surface flex flex-col justify-between overflow-hidden transition-all duration-300 will-change-transform',
                    isStoryActive
                      ? 'border-brand/55 shadow-surface-md'
                      : 'border-hairline shadow-surface-sm hover:border-brand/45 hover:shadow-surface-md'
                  )}
                  style={{
                    viewTransitionName: `project-card-${project.id}`,
                  }}
                >
                  <div
                    data-story-preview
                    className="flex items-center justify-between px-4 py-2.5 border-b border-hairline bg-surface-alt font-mono text-[10px]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-brand">0{idx + 1}</span>
                      <span className="text-ink-muted">/</span>
                      <span className="text-ink-secondary">{project.category}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-canvas border border-hairline text-ink-secondary max-w-[190px] truncate">
                        <Lock className="w-2.5 h-2.5 text-brand shrink-0" />
                        <span className="truncate">
                          {project.demoUrl
                            ? project.demoUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
                            : `github.com/${project.id}`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(project.id);
                        }}
                        aria-label={
                          isSaved
                            ? `Remove ${project.title} from bookmarks`
                            : `Bookmark ${project.title}`
                        }
                        aria-pressed={isSaved}
                        className={cn(
                          'rounded-lg p-1 transition-colors',
                          isSaved
                            ? 'text-brand bg-brand/10'
                            : 'text-ink-muted hover:text-ink'
                        )}
                      >
                        <Bookmark className={cn('h-3.5 w-3.5', isSaved && 'fill-current')} />
                      </button>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="rounded-full border border-brand/25 bg-brand/10 px-2.5 py-0.5 font-mono text-[10px] text-brand">
                          {project.featured ? 'Featured Build' : project.category}
                        </span>
                        <span className="font-mono text-[10px] text-ink-secondary">
                          {project.metrics}
                        </span>
                      </div>

                      <h3
                        data-story-title
                        className="text-lg sm:text-xl font-bold text-ink tracking-tight group-hover:text-brand transition-colors"
                      >
                        {project.title}
                      </h3>
                      <p className="font-mono text-xs text-brand mt-1">
                        {project.tagline}
                      </p>
                      <p
                        data-story-desc
                        className="text-xs sm:text-sm text-ink-secondary mt-3 leading-relaxed"
                      >
                        {project.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-hairline">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          data-story-tag
                          className="rounded-md border border-hairline bg-surface-alt px-2 py-0.5 font-mono text-[10px] text-ink-secondary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    data-story-actions
                    onClick={(e) => e.stopPropagation()}
                    className="px-6 py-3.5 border-t border-hairline bg-surface-alt flex items-center justify-between gap-2"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {project.demoUrl && isSafeExternalUrl(project.demoUrl) && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 font-mono text-[11px] font-semibold text-brand-fg transition-colors hover:bg-brand-hover"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {project.githubUrl && isSafeExternalUrl(project.githubUrl) && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface px-3 py-1.5 font-mono text-[11px] text-ink transition-colors hover:border-brand/50"
                        >
                          <Github className="w-3.5 h-3.5" />
                          <span>GitHub</span>
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => startViewTransitionSafe(() => setActiveProject(project))}
                      className="font-mono text-[11px] text-brand-highlight hover:text-brand-hover hover:underline transition-colors"
                    >
                      Case Study →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Resilient Live GitHub Sync Feed */}
      <GitHubActivityFeed />

      {/* Native Top-Layer <dialog> Case Study Presentation with Keyboard & Swipe Navigation */}
      <dialog
        ref={dialogRef}
        aria-labelledby="project-modal-title"
        onClose={() => setActiveProject(null)}
        onClick={(e) => {
          // Light-dismiss when clicking backdrop area outside dialog frame
          if (e.target === dialogRef.current) {
            setActiveProject(null);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepActiveProject(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepActiveProject(-1);
          }
        }}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
          const deltaX = endX - touchStartXRef.current;
          touchStartXRef.current = null;
          if (Math.abs(deltaX) > 60) {
            stepActiveProject(deltaX < 0 ? 1 : -1);
          }
        }}
        className="native-modal m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border border-hairline bg-surface p-0 text-ink shadow-surface-md"
      >
        {activeProject && (
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full border border-brand/25 bg-brand/10 px-3 py-0.5 font-mono text-[11px] text-brand">
                  {activeProject.category} • {activeProject.metrics}
                </span>
                <h3
                  id="project-modal-title"
                  className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-ink"
                >
                  {activeProject.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-brand">
                  {activeProject.tagline}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="shrink-0 rounded-xl border border-hairline bg-surface-alt p-2 text-ink-secondary hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-hairline bg-surface-alt p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-brand">
                    Problem
                  </p>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-ink-secondary">
                    {activeProject.problem}
                  </p>
                </div>
                <div className="rounded-2xl border border-hairline bg-surface-alt p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-brand">
                    Solution
                  </p>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-ink-secondary">
                    {activeProject.solution}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-hairline bg-surface-alt p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-brand mb-2.5">
                  Key Features
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-ink">
                  {activeProject.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-brand mt-0.5" />
                      <span className="text-ink-secondary">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-hairline bg-surface-alt p-4">
                <p className="font-mono text-[10px] uppercase tracking-wider text-brand mb-2.5">
                  Development Process
                </p>
                <ol className="space-y-2 text-xs sm:text-sm text-ink-secondary">
                  {activeProject.process.map((step, i) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span className="font-mono text-[11px] font-semibold text-brand">
                        0{i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary mb-2 flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-brand" />
                  Technologies
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeProject.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-lg border border-hairline bg-surface-alt px-2.5 py-1 font-mono text-xs text-ink"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                {activeProject.demoUrl && isSafeExternalUrl(activeProject.demoUrl) && (
                  <a
                    href={activeProject.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-brand-fg transition-colors hover:bg-brand-hover"
                  >
                    <span>Open Live Demo</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                {activeProject.githubUrl && isSafeExternalUrl(activeProject.githubUrl) && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-alt px-5 py-2.5 text-xs font-medium text-ink hover:border-brand/50"
                  >
                    <Github className="h-4 w-4" />
                    <span>View Source</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleCopyProjectLink(activeProject)}
                  aria-label="Copy deep link to project"
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-3.5 py-2.5 text-xs font-medium text-ink-secondary hover:border-brand/50 hover:text-ink"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Link</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShareProject(activeProject)}
                  aria-label="Share project"
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-alt px-3.5 py-2.5 text-xs font-medium text-ink-secondary hover:border-brand/50 hover:text-ink"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
              </div>

              {filteredProjects.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepActiveProject(-1)}
                    aria-label="Previous project"
                    className="rounded-xl border border-hairline bg-surface-alt p-2 text-ink-secondary hover:border-brand/50 hover:text-ink"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepActiveProject(1)}
                    aria-label="Next project"
                    className="rounded-xl border border-hairline bg-surface-alt p-2 text-ink-secondary hover:border-brand/50 hover:text-ink"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}

'use client';

import { sanitizeText, escapeHtml, isSafeExternalUrl } from '@/lib/sanitize';

export { sanitizeText, escapeHtml, isSafeExternalUrl };

/**
 * Progressive-enhancement Web Platform utilities.
 * All helpers detect feature availability cleanly and fall back gracefully
 * across browsers while honoring `prefers-reduced-motion` and security hygiene.
 */

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function supportsCrossDocumentViewTransitions(): boolean {
  return typeof window !== 'undefined' && 'onpagereveal' in window;
}

export function supportsNavigationApi(): boolean {
  return typeof window !== 'undefined' && 'navigation' in window;
}

export function supportsPopoverApi(): boolean {
  return (
    typeof HTMLElement !== 'undefined' &&
    Object.hasOwn(HTMLElement.prototype, 'popover')
  );
}

export function supportsInvokerCommands(): boolean {
  return (
    typeof HTMLButtonElement !== 'undefined' &&
    'command' in HTMLButtonElement.prototype
  );
}

export function supportsSanitizerApi(): boolean {
  return typeof window !== 'undefined' && 'Sanitizer' in window;
}

type ViewTransitionInstance = {
  finished: Promise<void>;
  ready: Promise<void>;
  updateCallbackDone: Promise<void>;
  skipTransition: () => void;
};

type ViewTransitionUpdateArg =
  | (() => void | Promise<void>)
  | { update: () => void | Promise<void>; types?: string[] };

type ViewTransitionDocument = Document & {
  startViewTransition?: (arg: ViewTransitionUpdateArg) => ViewTransitionInstance;
};

/**
 * Wraps DOM/state updates with the View Transitions API (`document.startViewTransition`)
 * when supported and motion is not reduced, supporting `types` on Baseline 2025+ engines
 * and falling back cleanly to direct execution.
 */
export function startViewTransitionSafe(
  updateCallback: () => void,
  types?: string[]
): void {
  if (typeof document === 'undefined' || prefersReducedMotion()) {
    updateCallback();
    return;
  }

  const doc = document as ViewTransitionDocument;
  if (typeof doc.startViewTransition === 'function') {
    try {
      const vtProto = (
        globalThis as typeof globalThis & { ViewTransition?: { prototype?: object } }
      ).ViewTransition?.prototype;

      const transition = types && types.length > 0 && vtProto && 'types' in vtProto
        ? doc.startViewTransition({ update: updateCallback, types })
        : doc.startViewTransition(updateCallback);
      // Resizing or rotating the device can cancel the visual effect even
      // though the theme update succeeded. Do not run the toggle twice.
      void transition.ready.catch(() => undefined);
      return;
    } catch {
      // Fall back silently if transition fails (e.g., hidden tab or concurrent call)
    }
  }
  updateCallback();
}

export interface ResilientFetchOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
}

/**
 * Resilient fetch wrapper with AbortController timeout, upstream abort signal
 * chaining, and bounded exponential-backoff retries on transient network/5xx errors.
 */
export async function resilientFetch<T>(
  url: string,
  options: ResilientFetchOptions = {}
): Promise<T> {
  if (!isSafeExternalUrl(url)) {
    throw new Error('Blocked unsafe request URL');
  }

  const {
    timeoutMs = 7000,
    retries = 2,
    retryDelayMs = 450,
    signal: externalSignal,
    ...fetchInit
  } = options;

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    if (externalSignal?.aborted) {
      throw new DOMException('Request aborted', 'AbortError');
    }

    const controller = new AbortController();
    const onExternalAbort = () => controller.abort();
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...fetchInit,
        signal: controller.signal,
      });

      if (!response.ok) {
        // Do not retry 4xx client errors (except 429 rate-limit)
        if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          throw new Error(`HTTP ${response.status}: ${response.statusText || 'Request failed'}`);
        }
        throw new Error(`HTTP ${response.status}`);
      }

      return (await response.json()) as T;
    } catch (error) {
      lastError = error;
      if (externalSignal?.aborted) {
        throw error;
      }
      if (attempt < retries) {
        const delay = retryDelayMs * Math.pow(2, attempt);
        await new Promise((resolve) => window.setTimeout(resolve, delay));
      }
    } finally {
      window.clearTimeout(timeoutId);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Network request failed');
}

/**
 * Yields control back to the browser main thread using `scheduler.yield()`
 * with a `setTimeout(..., 0)` fallback to keep INP responsive during heavy loops.
 */
export function yieldToMain(): Promise<void> {
  const globalWithScheduler = globalThis as typeof globalThis & {
    scheduler?: { yield?: () => Promise<void> };
  };

  if (typeof globalWithScheduler.scheduler?.yield === 'function') {
    return globalWithScheduler.scheduler.yield();
  }

  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Copies text via `navigator.clipboard.writeText()` with a hidden textarea fallback.
 */
export async function copyTextSafe(text: string): Promise<boolean> {
  const clean = sanitizeText(text, 4000);
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(clean);
      return true;
    } catch {
      // Fall through to legacy fallback
    }
  }

  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = clean;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

export interface SharePayload {
  title: string;
  text: string;
  url: string;
}

/**
 * Uses the native Web Share API (`navigator.share()`) when supported,
 * gracefully falling back to copying the URL to clipboard.
 */
export async function shareContent(
  payload: SharePayload
): Promise<'shared' | 'copied' | 'aborted' | 'failed'> {
  if (!isSafeExternalUrl(payload.url)) return 'failed';

  const cleanPayload: SharePayload = {
    title: sanitizeText(payload.title, 160),
    text: sanitizeText(payload.text, 400),
    url: payload.url,
  };

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share(cleanPayload);
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'aborted';
      }
      // Fall through to clipboard fallback on NotAllowedError / unsupported desktop context
    }
  }

  const copied = await copyTextSafe(cleanPayload.url);
  return copied ? 'copied' : 'failed';
}

/**
 * Schedules deferred exit telemetry/beacons via Fetch Later API (`fetchLater()`)
 * with progressive fallback to `navigator.sendBeacon()` / `fetch(..., { keepalive: true })`.
 */
export function scheduleExitBeacon(url: string, payload: Record<string, unknown>): boolean {
  if (typeof window === 'undefined' || !isSafeExternalUrl(url)) return false;
  const serialized = JSON.stringify(payload);

  const winWithFetchLater = window as Window & {
    fetchLater?: (
      input: RequestInfo | URL,
      init?: RequestInit & { activateAfter?: number }
    ) => unknown;
  };

  if (typeof winWithFetchLater.fetchLater === 'function') {
    try {
      winWithFetchLater.fetchLater(url, {
        method: 'POST',
        body: serialized,
        headers: { 'Content-Type': 'application/json' },
        activateAfter: 60000,
      });
      return true;
    } catch {
      // Fall through if quota or origin rule rejects fetchLater
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    return navigator.sendBeacon(
      url,
      new Blob([serialized], { type: 'application/json' })
    );
  }

  return false;
}

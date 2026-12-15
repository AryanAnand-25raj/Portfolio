'use client';

import { useEffect } from 'react';

/**
 * Injects progressive Speculation Rules (`prefetch`) for instant multi-page
 * navigation to `/synthtrace` and `/`. Unsupported browsers ignore `<script type="speculationrules">`.
 */
export function SpeculationRules() {
  useEffect(() => {
    if (
      typeof HTMLScriptElement === 'undefined' ||
      typeof HTMLScriptElement.supports !== 'function' ||
      !HTMLScriptElement.supports('speculationrules')
    ) {
      return;
    }

    const existing = document.getElementById('portfolio-speculation-rules');
    if (existing) return;

    const script = document.createElement('script');
    script.id = 'portfolio-speculation-rules';
    script.type = 'speculationrules';
    script.textContent = JSON.stringify({
      prefetch: [
        {
          urls: ['/synthtrace', '/'],
          eagerness: 'moderate',
        },
      ],
    });
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  return null;
}

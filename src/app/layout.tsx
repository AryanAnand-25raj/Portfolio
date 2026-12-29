import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/geist/index.css';
import '@fontsource-variable/geist-mono/index.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './globals.css';
import { ThemeProvider } from '@/context/theme-context';
import { MotionProvider } from '@/components/providers/motion-provider';
import { ToastProvider } from '@/components/providers/toast-provider';
import { SwRegister } from '@/components/providers/sw-register';
import { SpeculationRules } from '@/components/providers/speculation-rules';

export const metadata: Metadata = {
  title: 'Aryan Anand — Portfolio | Software Developer',
  description:
    'Portfolio of Aryan Anand — Computer Science Engineering student building full-stack web applications, Python ML pipelines, and cloud-ready systems.',
  keywords: [
    'Aryan Anand',
    'Portfolio',
    'Software Developer',
    'Next.js',
    'React',
    'TypeScript',
    'Python',
    'Machine Learning',
    'AWS',
    'Galgotias College',
  ],
  authors: [{ name: 'Aryan Anand', url: 'https://github.com/AryanAnand-25raj' }],
  openGraph: {
    title: 'Aryan Anand — Portfolio',
    description:
      'Computer Science Engineering Student | Developer | Cloud Enthusiast. Full-stack web applications, applied AI, and cloud foundations.',
    url: 'https://aryan-anand.vercel.app',
    siteName: 'Aryan Anand — Portfolio',
    images: [
      {
        url: 'https://avatars.githubusercontent.com/u/229626076?v=4',
        width: 1200,
        height: 630,
        alt: 'Aryan Anand',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F5F0' },
    { media: '(prefers-color-scheme: dark)', color: '#141513' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="font-sans antialiased bg-canvas text-ink selection:bg-brand/25 selection:text-brand-highlight">
        <MotionProvider>
          <ThemeProvider>
            <ToastProvider>
              <SwRegister />
              <SpeculationRules />
              {children}
            </ToastProvider>
          </ThemeProvider>
        </MotionProvider>
      </body>
    </html>
  );
}

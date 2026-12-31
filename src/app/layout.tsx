import './globals.css';
import type { Metadata, Viewport } from 'next';
export const metadata: Metadata = { title: 'The Equinsider', description: 'Pferdewissen, das stimmt.' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#FFFFFF' };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="de"><head>
    <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700;800&family=Instrument+Sans:wght@500;700&display=swap" rel="stylesheet" />
  </head><body>{children}</body></html>;
}

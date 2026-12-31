'use client';
// Vertical (9:16) video for the feed. Starts muted and loops, because browsers block autoplay with sound.
export default function VideoCard({ src, poster, title, height = 372 }: { src: string; poster?: string | null; title: string; height?: number }) {
  return <div style={{ background: '#CFE0FF', display: 'flex', justifyContent: 'center' }}>
    <video src={src} poster={poster || undefined} aria-label={title} controls muted loop playsInline autoPlay preload="metadata" style={{ height, width: Math.round(height * 9 / 16), maxWidth: '100%', background: '#CFE0FF', display: 'block' }} />
  </div>;
}

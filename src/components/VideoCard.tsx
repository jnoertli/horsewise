'use client';
import { useEffect, useRef } from 'react';
// Vertical (9:16) video for the feed. Starts muted and loops, because browsers block autoplay with sound.
export default function VideoCard({ src, poster, title, height = 372 }: { src: string; poster?: string | null; title: string; height?: number }) {
  return <div style={{ background: '#CFE0FF', display: 'flex', justifyContent: 'center' }}>
    <video src={src} poster={poster || undefined} aria-label={title} controls muted loop playsInline autoPlay preload="metadata" style={{ height, width: Math.round(height * 9 / 16), maxWidth: '100%', background: '#CFE0FF', display: 'block' }} />
  </div>;
}

// Video inside a reel: plays only while its reel is on screen, tap = pause/play, shared sound switch.
export function ReelVideo({ src, poster, title, active, muted, onSound }: { src: string; poster?: string | null; title: string; active: boolean; muted: boolean; onSound: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = ref.current; if (!v) return; v.muted = muted; if (active) { v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); } else { v.pause(); v.currentTime = 0; } }, [active, muted]);
  return <div style={{ background: '#CFE0FF', height: '100%', display: 'flex', justifyContent: 'center', position: 'relative' }}>
    <video ref={ref} src={src} poster={poster || undefined} aria-label={title} muted loop playsInline preload={active ? 'auto' : 'none'} onClick={() => { const v = ref.current; if (v) v.paused ? v.play().catch(() => {}) : v.pause(); }} style={{ height: '100%', maxWidth: '100%', aspectRatio: '9 / 16', objectFit: 'contain', display: 'block' }} />
    <button className="sound" onClick={onSound} aria-label={muted ? 'Ton einschalten' : 'Ton ausschalten'}>{muted ? 'Ton an' : 'Ton aus'}</button>
  </div>;
}

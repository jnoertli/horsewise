'use client';
import { useState } from 'react';
import { Icon, D, Pill, post } from '@/components/Ui';
export default function Go({ productId, seller, name }: { productId: string; seller: string; name: string }) {
  const [open, setOpen] = useState(false); const [done, setDone] = useState(false);
  return <>
    <button className="btn" style={{ marginTop: 12 }} onClick={() => setOpen(true)}>Zu {seller} <Icon d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" color="#fff" size={18} /></button>
    <p className="small muted" style={{ textAlign: 'center' }}>Öffnet nach einem kurzen Hinweis den Shop des Verkäufers. Wir erhalten möglicherweise eine Provision. Sie ändert nicht, was wir empfehlen.</p>
    {open && <><div className="overlay" onClick={() => setOpen(false)} /><div className="sheet" role="dialog" aria-label="Du verlässt The Equinsider"><div className="grab" /><Pill kind="ad" icon={D.link}>Affiliate-Link</Pill>
      <div className="serif" style={{ fontSize: 34, lineHeight: '38px', margin: '10px 0' }}>Du verlässt The Equinsider</div>
      <p>Du öffnest den Shop von {seller}, um {name} zu kaufen. Wir erhalten möglicherweise eine Provision, wenn du kaufst. Sie ändert nicht, was wir empfehlen, und du zahlst den gleichen Preis.</p>
      {done ? <p className="card" style={{ background: '#FFD21F', color: '#1536B8' }}>Demo: Diese frühe Version hat noch keinen echten Verkäufer, darum öffnet sich nichts. Dein Klick wurde gezählt, damit wir lernen, ob dieser Schritt funktioniert.</p>
        : <button className="btn" onClick={async () => { await post('/api/click', { productId }); setDone(true); }}>Weiter zu {seller}</button>}
      <button className="link" onClick={() => setOpen(false)}>Zurück</button></div></>}
  </>;
}

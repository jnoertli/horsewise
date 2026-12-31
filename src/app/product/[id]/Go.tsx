'use client';
import { useState } from 'react';
import { Icon, D, Pill, post } from '@/components/Ui';
export default function Go({ productId, seller, name }: { productId: string; seller: string; name: string }) {
  const [open, setOpen] = useState(false); const [done, setDone] = useState(false);
  return <>
    <button className="btn" style={{ marginTop: 12 }} onClick={() => setOpen(true)}>Go to {seller} <Icon d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" color="#fff" size={18} /></button>
    <p className="small muted" style={{ textAlign: 'center' }}>Opens the seller&apos;s shop after a short notice. We may earn a commission. It does not change what we recommend.</p>
    {open && <><div className="overlay" onClick={() => setOpen(false)} /><div className="sheet" role="dialog" aria-label="You are leaving The Equinsider"><div className="grab" /><Pill kind="ad" icon={D.link}>Affiliate link</Pill>
      <div className="serif" style={{ fontSize: 34, lineHeight: '38px', margin: '10px 0' }}>You are leaving The Equinsider</div>
      <p>You are opening {seller}&apos;s shop to buy {name}. We may earn a commission if you buy. It does not change what we recommend, and you pay the same price.</p>
      {done ? <p className="card" style={{ background: '#FFD21F', color: '#1536B8' }}>Demo: this early version has no live seller yet, so nothing opens. Your click was counted so we can learn if this step works.</p>
        : <button className="btn" onClick={async () => { await post('/api/click', { productId }); setDone(true); }}>Continue to {seller}</button>}
      <button className="link" onClick={() => setOpen(false)}>Go back</button></div></>}
  </>;
}

import { q, one } from './db';
import { parseCaption, metaFromTags, topicOf } from './caption';
// Holt geplante und gesendete Instagram-Beiträge aus Buffer (GraphQL, https://developers.buffer.com) und legt sie als Entwürfe im Feed ab.
// Nichts erscheint im Feed, bevor es unter /admin/content freigegeben wird.
const endpoint = () => process.env.BUFFER_API_URL || 'https://api.buffer.com';
export const bufferConfigured = () => !!process.env.BUFFER_API_KEY;
const safeId = (s: string) => { if (!/^[\w-]{1,64}$/.test(s)) throw new Error('Ungültige Buffer-ID'); return JSON.stringify(s); };
async function gql(query: string): Promise<any> {
  const r = await fetch(endpoint(), { method: 'POST', headers: { authorization: `Bearer ${process.env.BUFFER_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ query }) });
  if (r.status === 429) throw new Error(`Buffer-Limit erreicht. Warte ${r.headers.get('retry-after') || 'einige'} Sekunden.`);
  if (r.status === 401 || r.status === 403) throw new Error('Buffer lehnt den API-Schlüssel ab. Prüfe BUFFER_API_KEY.');
  if (!r.ok) throw new Error(`Buffer antwortet mit HTTP ${r.status}.`);
  const j = await r.json(); if (j.errors?.length) throw new Error('Buffer: ' + j.errors.map((e: any) => e.message).join('; ').slice(0, 300)); return j.data;
}
export type SyncResult = { at: string; fetched: number; created: number; updated: number; changedUpstream: number; skipped: number; channels: string[]; error?: string };

export async function syncBuffer(): Promise<SyncResult> {
  const res: SyncResult = { at: new Date().toISOString(), fetched: 0, created: 0, updated: 0, changedUpstream: 0, skipped: 0, channels: [] };
  try {
    if (!bufferConfigured()) throw new Error('BUFFER_API_KEY fehlt.');
    let org = process.env.BUFFER_ORG_ID || '';
    if (!org) { const d = await gql('query { account { organizations { id name } } }'); org = d.account?.organizations?.[0]?.id; if (!org) throw new Error('Keine Buffer-Organisation gefunden.'); }
    const ch = (await gql(`query { channels(input: { organizationId: ${safeId(org)} }) { id name displayName service isDisconnected } }`)).channels as any[];
    const wanted = (process.env.BUFFER_CHANNEL_IDS || '').split(',').map(s => s.trim()).filter(Boolean);
    const use = ch.filter(c => (wanted.length ? wanted.includes(c.id) : c.service === 'instagram') && !c.isDisconnected);
    if (!use.length) throw new Error(`Kein passender Kanal. Gefunden: ${ch.map(c => c.service).join(', ') || 'keine'}. Setze BUFFER_CHANNEL_IDS oder verbinde Instagram in Buffer.`);
    res.channels = use.map(c => c.displayName || c.name);
    const since = new Date(Date.now() - 120 * 864e5).toISOString(); let after = ''; const nodes: any[] = [];
    for (let page = 0; page < 5; page++) {
      const d = await gql(`query { posts(first: 50${after ? `, after: ${safeId(after)}` : ''}, input: { organizationId: ${safeId(org)}, filter: { status: [scheduled, sent], channelIds: [${use.map(c => safeId(c.id)).join(',')}], startDate: ${JSON.stringify(since)} } }) { edges { node { id text dueAt sentAt createdAt status channelId externalLink tags { name } assets { id mimeType source thumbnail type } } } pageInfo { hasNextPage endCursor } } }`);
      nodes.push(...d.posts.edges.map((e: any) => e.node)); if (!d.posts.pageInfo.hasNextPage) break; after = d.posts.pageInfo.endCursor;
    }
    res.fetched = nodes.length;
    for (const n of nodes) {
      try {
        const text = String(n.text || ''); if (!text.trim() && !(n.assets || []).length) { res.skipped++; continue; }
        const p = parseCaption(text); const meta = metaFromTags((n.tags || []).map((t: any) => t.name)); const assets = (n.assets || []).filter((a: any) => a.source && /^https:\/\//.test(a.source));
        const media = assets.map((a: any) => ({ type: a.type, url: a.source, thumb: a.thumbnail || null, mime: a.mimeType }));
        const video = media.find((m: any) => m.type === 'video'); const image = media.find((m: any) => m.type === 'image');
        const kind = video ? 'video' : image ? 'image' : 'text'; const id = 'b-' + n.id; const at = n.sentAt || n.dueAt || n.createdAt || null;
        const ex = await one<{ id: string; published: boolean; edited: boolean; caption: string | null; archived: boolean }>("SELECT id,published,edited,caption,archived FROM content_items WHERE source='buffer' AND external_id=$1", [n.id]);
        const fields = [p.title || 'Beitrag aus Buffer', topicOf(meta), p.body.length ? p.body : [p.title], meta.need_keys, meta.seasons, meta.work_levels, meta.housing, meta.tags, JSON.stringify(p.sources), kind, video?.url || null, (video?.thumb || image?.url || null), JSON.stringify(media), at, text, n.externalLink || null, n.status];
        if (!ex) {
          await q(`INSERT INTO content_items(id,source,external_id,title,topic,body,need_keys,seasons,work_levels,housing,tags,sources,kind,video_url,poster_url,media,publish_at,caption,ext_link,buffer_status,cover,quality,prior,reviewed,is_sample,ai_assisted,published,synced_at)
                   VALUES($1,'buffer',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,'blue',0.8,0.5,false,false,false,false,now())`, [id, n.id, ...fields]); res.created++;
        } else if (!ex.published && !ex.edited && !ex.archived) {
          await q(`UPDATE content_items SET title=$2,topic=$3,body=$4,need_keys=$5,seasons=$6,work_levels=$7,housing=$8,tags=$9,sources=$10,kind=$11,video_url=$12,poster_url=$13,media=$14,publish_at=$15,caption=$16,ext_link=$17,buffer_status=$18,synced_at=now() WHERE id=$1`, [ex.id, ...fields]); res.updated++;
        } else if ((ex.caption || '') !== text) { await q('UPDATE content_items SET upstream_changed=true, buffer_status=$2, synced_at=now() WHERE id=$1', [ex.id, n.status]); res.changedUpstream++; }
        else await q('UPDATE content_items SET buffer_status=$2, synced_at=now() WHERE id=$1', [ex.id, n.status]);
      } catch (e: any) { console.error('buffer item', n.id, e); res.skipped++; }
    }
  } catch (e: any) { res.error = e.message || String(e); console.error('buffer sync', e); }
  await q("INSERT INTO settings(key,value) VALUES('buffer_last_sync',$1) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value", [JSON.stringify(res)]);
  return res;
}
export async function lastSync(): Promise<SyncResult | null> { const r = await one<{ value: string }>("SELECT value FROM settings WHERE key='buffer_last_sync'"); try { return r ? JSON.parse(r.value) : null; } catch { return null; } }

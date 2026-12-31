import pg from 'pg';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { products, items } from '../db/seed.mjs';
const url = (process.env.DATABASE_URL || '').trim();
// Never block startup: the web server must come up so /health can explain what is wrong.
if (!url) { console.error('[migrate] DATABASE_URL is empty or missing. On Railway: web service > Variables > New Variable > DATABASE_URL > reference ${{Postgres.DATABASE_URL}}. Starting without a database.'); process.exit(0); }
const ssl = /sslmode=require/.test(url) ? { rejectUnauthorized: false } : undefined;
const pool = new pg.Pool({ connectionString: url, ssl });
for (let attempt = 1; attempt <= 6; attempt++) try {
  await pool.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await pool.query("INSERT INTO settings(key,value) VALUES('session_secret',$1) ON CONFLICT DO NOTHING", [randomBytes(32).toString('hex')]);
  await pool.query("DELETE FROM products WHERE id IN ('p1','p2','p3','p4','p5','p6','p7')");
  for (const p of products) await pool.query(
    `INSERT INTO products(id,name,size_label,seller,price_chf,per_day_chf,category,need_keys,fit_reasons,not_reasons,alt_ids,url,is_sample,brand,partner,price_checked,rating)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,false,$13,$14,$15,$16) ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name,size_label=EXCLUDED.size_label,seller=EXCLUDED.seller,price_chf=EXCLUDED.price_chf,per_day_chf=EXCLUDED.per_day_chf,category=EXCLUDED.category,need_keys=EXCLUDED.need_keys,fit_reasons=EXCLUDED.fit_reasons,not_reasons=EXCLUDED.not_reasons,alt_ids=EXCLUDED.alt_ids,url=EXCLUDED.url,is_sample=false,brand=EXCLUDED.brand,partner=EXCLUDED.partner,price_checked=EXCLUDED.price_checked,rating=EXCLUDED.rating`,
    [p.id,p.name,p.size_label,p.seller,p.price_chf,p.per_day_chf,p.category,p.need_keys,JSON.stringify(p.fit_reasons),JSON.stringify(p.not_reasons),p.alt_ids,p.url,p.brand,p.partner,p.price_checked,p.rating]);
  for (const c of items) await pool.query(
    `INSERT INTO content_items(id,topic,title,body,need_keys,seasons,work_levels,housing,tags,quality,prior,sources,product_ids,cover,kind,video_url,poster_url,ai_assisted)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) ON CONFLICT (id) DO UPDATE SET topic=EXCLUDED.topic,title=EXCLUDED.title,body=EXCLUDED.body,need_keys=EXCLUDED.need_keys,seasons=EXCLUDED.seasons,work_levels=EXCLUDED.work_levels,housing=EXCLUDED.housing,tags=EXCLUDED.tags,quality=EXCLUDED.quality,prior=EXCLUDED.prior,sources=EXCLUDED.sources,product_ids=EXCLUDED.product_ids,cover=EXCLUDED.cover,kind=EXCLUDED.kind,video_url=EXCLUDED.video_url,poster_url=EXCLUDED.poster_url,ai_assisted=EXCLUDED.ai_assisted`,
    [c.id,c.topic,c.title,c.body,c.need_keys,c.seasons,c.work_levels,c.housing,c.tags,c.quality,c.prior,JSON.stringify(c.sources),c.product_ids,c.cover,c.kind||'text',c.video_url||null,c.poster_url||null,c.ai_assisted!==false]);
  console.log('migrate ok: %d products, %d items', products.length, items.length);
  break;
} catch (e) { console.error(`[migrate] attempt ${attempt} failed:`, e.message); if (attempt < 6) await new Promise(r => setTimeout(r, 4000)); }
await pool.end();
process.exit(0);

# The Equinsider

A calm, personal assistant for horse owners: onboarding in about 3 minutes, a feed built around your own horse with "Why am I seeing this?", an Ask tab answered only from stored sources, and product suggestions with reasons *not* to buy. Working title.

**Status: early MVP (affiliate phase).** Content, sellers, prices and sources are SAMPLE data and have **not been reviewed by a vet**. The red-flag word list is a demo. Do not present this to real users as veterinary advice before a vet and a lawyer have reviewed it.

## Stack
Next.js 14 (App Router, TypeScript) · PostgreSQL · plain SQL migrations · optional Claude API for rephrasing answers.

## Safety rules built in
- Red-flag check (colic, collapse, choke, bleeding, ...) runs **before** any model call, in onboarding and Ask. It shows the vet screen, logs an incident, and pauses product links for 24 hours.
- No diagnosis, no dosing. Health details are not collected.
- Ranking = 0.40 need + 0.25 attribute fit + 0.10 tag similarity + 0.10 outcome prior + 0.15 season context, times content quality. Sponsorship and commission are **not** inputs (covered by a test). Every recommendation logs its score components.
- Labels: AI-assisted, Draft: not vet reviewed, Affiliate link, Sample product.

## Run locally
```bash
cp .env.example .env   # set DATABASE_URL
npm install
npm run dev
npm test
```

## Deploy on Railway
1. New Project > Deploy from GitHub repo > `jnoertli/horsewise`.
2. Add a **PostgreSQL** service to the project.
3. In the web service > Variables > New Variable: name `DATABASE_URL`, then use the **reference picker** to choose `${{Postgres.DATABASE_URL}}`. Do not leave it empty.
4. Optional: `ANTHROPIC_API_KEY` (answers get rephrased by Claude, still limited to the retrieved source).
5. Service > Settings > Networking > **Generate Domain**.

On every start the app creates its tables, a session secret, and loads the sample content. `/health` shows database status.

## Not in this version
Open creator uploads, native apps, in-app checkout (the flow is designed; build it after legal review), health records, comments.

## 3D horse (Stall tab)
A more realistic 3D horse built entirely from curve-based soft bodies (lofts) in `src/components/HorseViewer.tsx` (three.js, no third-party model, so no licence question). Torso, neck/head and jointed legs, a four-beat walk cycle, breathing, blinking, ear movement, mane and tail from strands, soft shadows, three coat colours. Yellow dots mark regions and follow the animated parts; tapping a dot or a chip shows general information from `src/lib/body.ts`. The texts are drafts: the warning signs especially must be reviewed by a vet. No health data of the horse is collected. A licensed, scanned model can replace the geometry later.

## Feed
The feed is a vertical swipe feed (like Reels): one item per screen, it snaps into place, and the next item is one swipe up. Videos play (muted) only while their item is on screen. Save and Ask are small buttons on the right; "Warum das?" and the reason line sit under each item.

## Video items
A feed item can be a vertical (9:16) video: set `kind:'video'`, `video_url` and `poster_url` in `db/seed.mjs` and put the files in `public/videos/`. The first one is the Mythos-Check "Macht Hafer wirklich heiss?". Videos start muted and loop, with the browser's own controls. The ranking treats them like any other item.

## Password reset
Logged-in users can change their password in the Stall tab. "Passwort vergessen?" on the login page sends a single-use link (valid 60 minutes) by email through Resend. It stays off until you set `RESEND_API_KEY` and `MAIL_FROM` (a sender address on a domain verified in Resend) on the web service. Optional: `APP_URL` to force the link's base address.

## Products
Real partner products live in `db/products.mjs`: 5 from EQX (eqx.vet) and 14 feed, mash and mineral products from Felix Bühler (felix-buehler.ch). Prices are as of 31.12.2026 and links are plain product links, not yet affiliate-tracking links. EQX Colex is deliberately not included, because it is sold as a first measure for acute colic signs and the app's rule is that colic means calling a vet. Ranking never uses partner status or commission.

## Language
The app is in Swiss standard German (du-form, ss instead of ß). Content, labels, errors, and the red-flag phrases (German and English) are all German-first. The red-flag list and the vet-screen wording are demos and must be reviewed by a vet before launch. English can be added later; strings are currently inline in the components.

## Corporate design
Follows the brand guide "The Equinsider: Brand-Guide": Koppelblau `#1536B8` and Hafergelb `#FFD21F` carry the brand, Himmel `#CFE0FF`, Tinte `#0A1440` and Weiss accompany. Fonts: Bricolage Grotesque 800/700 for headlines, Instrument Sans for text. Flat square edges (only avatars are round). The horse head replaces the first I of the wordmark (`src/components/Logo.tsx`; below 200 px width the version without eyes and nostrils is used). No green, because green belongs to EQX.
One deliberate exception: the vet emergency screen uses a red (`#B42318`), because urgency must not look like the rest of the app.

## 3D-Pferd

Stall-Tab mit antippbarem 3D-Pferd, optional mit eigenem Modell und Fell aus dem Foto: [docs/3d-model.md](docs/3d-model.md).

## Buffer

Beiträge aus Buffer (Instagram) landen als Entwurf im Feed und gehen erst nach Freigabe unter `/admin/content` live. Einrichtung, Caption-Format und Tags: [docs/buffer.md](docs/buffer.md).

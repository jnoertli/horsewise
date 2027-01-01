CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value text NOT NULL);
CREATE TABLE IF NOT EXISTS users (
  id serial PRIMARY KEY, email text UNIQUE NOT NULL, pw_hash text NOT NULL, name text,
  level text, consent_personalisation boolean NOT NULL DEFAULT false, consent_health boolean NOT NULL DEFAULT false,
  consent_marketing boolean NOT NULL DEFAULT false, onboarded boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS horses (
  id serial PRIMARY KEY, user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE, name text NOT NULL,
  age int, sex text, breed text, height_cm int, weight_kg int, weight_estimated boolean NOT NULL DEFAULT true,
  work_level text NOT NULL DEFAULT 'medium', housing text, feeds text[] NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS needs (
  id serial PRIMARY KEY, horse_id int NOT NULL REFERENCES horses(id) ON DELETE CASCADE, key text NOT NULL,
  status text NOT NULL DEFAULT 'open', source text NOT NULL DEFAULT 'user', created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (horse_id, key));
CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY, name text NOT NULL, size_label text, seller text NOT NULL, price_chf numeric(8,2) NOT NULL,
  per_day_chf numeric(8,2), category text, need_keys text[] NOT NULL DEFAULT '{}', fit_reasons jsonb NOT NULL DEFAULT '[]',
  not_reasons jsonb NOT NULL DEFAULT '[]', alt_ids text[] NOT NULL DEFAULT '{}', url text, is_sample boolean NOT NULL DEFAULT true);
ALTER TABLE products ADD COLUMN IF NOT EXISTS brand text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS partner text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS price_checked text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS rating numeric(3,2);
CREATE TABLE IF NOT EXISTS content_items (
  id text PRIMARY KEY, topic text NOT NULL, title text NOT NULL, body text[] NOT NULL, need_keys text[] NOT NULL DEFAULT '{}',
  seasons text[] NOT NULL DEFAULT '{}', work_levels text[] NOT NULL DEFAULT '{}', housing text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}', quality numeric(3,2) NOT NULL DEFAULT 0.8, prior numeric(3,2) NOT NULL DEFAULT 0.5,
  sources jsonb NOT NULL DEFAULT '[]', product_ids text[] NOT NULL DEFAULT '{}', reviewed boolean NOT NULL DEFAULT false,
  cover text NOT NULL DEFAULT 'spruce', is_sample boolean NOT NULL DEFAULT true);
CREATE TABLE IF NOT EXISTS feedback (
  id serial PRIMARY KEY, user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE, horse_id int NOT NULL REFERENCES horses(id) ON DELETE CASCADE,
  item_id text NOT NULL, kind text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (horse_id, item_id, kind));
CREATE TABLE IF NOT EXISTS recommendation_log (
  id serial PRIMARY KEY, horse_id int NOT NULL REFERENCES horses(id) ON DELETE CASCADE, item_id text NOT NULL,
  score numeric(5,3) NOT NULL, components jsonb NOT NULL, reasons jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS messages (
  id serial PRIMARY KEY, horse_id int NOT NULL REFERENCES horses(id) ON DELETE CASCADE, role text NOT NULL, text text NOT NULL,
  sources jsonb NOT NULL DEFAULT '[]', product_id text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS incidents (
  id serial PRIMARY KEY, user_id int REFERENCES users(id) ON DELETE SET NULL, horse_id int REFERENCES horses(id) ON DELETE SET NULL,
  surface text NOT NULL, matched text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS click_log (
  id serial PRIMARY KEY, user_id int REFERENCES users(id) ON DELETE SET NULL, product_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());

CREATE TABLE IF NOT EXISTS password_resets (token_hash text PRIMARY KEY, user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL, used boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'text';
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS poster_url text;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS ai_assisted boolean NOT NULL DEFAULT true;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'editorial';
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS external_id text;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS publish_at timestamptz;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS archived boolean NOT NULL DEFAULT false;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS caption text;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS media jsonb NOT NULL DEFAULT '[]';
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS ext_link text;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS buffer_status text;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS edited boolean NOT NULL DEFAULT false;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS upstream_changed boolean NOT NULL DEFAULT false;
CREATE UNIQUE INDEX IF NOT EXISTS content_items_ext ON content_items(source, external_id) WHERE external_id IS NOT NULL;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS synced_at timestamptz;

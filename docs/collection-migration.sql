-- RefaadStack collection_items migration
-- Run in the Supabase SQL Editor. Safe to run more than once.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS collection_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  url TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'recommendation',
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE collection_items ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE collection_items ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'recommendation';
ALTER TABLE collection_items ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE collection_items ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE collection_items ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;
ALTER TABLE collection_items ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE collection_items ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_collection_items_sort_order
  ON collection_items(sort_order);
CREATE INDEX IF NOT EXISTS idx_collection_items_is_active
  ON collection_items(is_active);
CREATE INDEX IF NOT EXISTS idx_collection_items_category
  ON collection_items(category);

ALTER TABLE collection_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read collection_items" ON collection_items;
CREATE POLICY "Public can read collection_items"
  ON collection_items FOR SELECT
  USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage collection_items" ON collection_items;
CREATE POLICY "Admins can manage collection_items"
  ON collection_items FOR ALL
  USING (EXISTS (
    SELECT 1 FROM admins WHERE admins.id::text = current_user::text
  ));

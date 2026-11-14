-- View counters for local preview pages (champion guide + champion details).
-- Run once in the Supabase SQL editor. Separate from blog_posts so preview
-- traffic never mixes with published article stats.
-- Dev-only: safe to drop the table when the preview routes are removed.

CREATE TABLE IF NOT EXISTS preview_views (
  slug TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE preview_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view preview counts" ON preview_views;
CREATE POLICY "Public can view preview counts"
  ON preview_views FOR SELECT
  USING (true);

CREATE OR REPLACE FUNCTION increment_preview_views(view_slug TEXT)
RETURNS INT AS $$
DECLARE
  new_count INT;
BEGIN
  INSERT INTO preview_views (slug, views, updated_at)
  VALUES (view_slug, 1, NOW())
  ON CONFLICT (slug)
  DO UPDATE SET views = preview_views.views + 1, updated_at = NOW()
  RETURNING views INTO new_count;
  RETURN new_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

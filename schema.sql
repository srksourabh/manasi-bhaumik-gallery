CREATE TABLE IF NOT EXISTS artworks (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  item_type TEXT NOT NULL DEFAULT 'Painting',
  year INTEGER NOT NULL,
  collection_slug TEXT NOT NULL,
  collection_title TEXT NOT NULL,
  src TEXT NOT NULL,
  ratio REAL NOT NULL,
  base_price_usd REAL NOT NULL,
  edition_size INTEGER NOT NULL,
  editions_remaining INTEGER NOT NULL,
  medium TEXT NOT NULL,
  description TEXT NOT NULL,
  ai_analysis_json TEXT NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  items_json TEXT NOT NULL,
  subtotal_usd REAL NOT NULL,
  currency TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

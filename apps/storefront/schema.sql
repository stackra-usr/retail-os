-- Public projection only. POS owns product and tenant data.
CREATE TABLE shops (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0,1))
);
CREATE TABLE domains (
  hostname TEXT PRIMARY KEY NOT NULL COLLATE NOCASE,
  shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  provider_id TEXT NOT NULL UNIQUE,
  ownership_verified INTEGER NOT NULL DEFAULT 0,
  certificate_active INTEGER NOT NULL DEFAULT 0,
  valid_until INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE products (
  shop_id TEXT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  display_price TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(shop_id, sku)
);

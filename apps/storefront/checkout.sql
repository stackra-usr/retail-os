-- Run after schema.sql and catalog.sql. Requests are unpaid until reconciled at the till.
CREATE TABLE IF NOT EXISTS pickup_orders (
  id TEXT PRIMARY KEY NOT NULL,
  shop_id TEXT NOT NULL REFERENCES shops(id),
  key_hash TEXT NOT NULL,
  lines TEXT NOT NULL CHECK (json_valid(lines)),
  currency TEXT NOT NULL,
  total_minor INTEGER NOT NULL CHECK (total_minor >= 0),
  status TEXT NOT NULL DEFAULT 'received' CHECK(status IN ('received','ready','collected','declined')),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE(shop_id,key_hash)
);
CREATE INDEX IF NOT EXISTS pickup_orders_by_shop ON pickup_orders(shop_id,created_at DESC);

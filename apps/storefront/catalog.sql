-- Prices are VAT-inclusive, in the POS market currency.
ALTER TABLE products ADD COLUMN price_minor INTEGER CHECK(price_minor >= 0);
ALTER TABLE products ADD COLUMN currency TEXT;
CREATE TABLE shop_publications (
  shop_id TEXT PRIMARY KEY NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  currency TEXT NOT NULL,
  synced_at INTEGER NOT NULL DEFAULT (unixepoch())
);

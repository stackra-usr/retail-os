-- A custom hostname must have a merchant-bound DNS proof in addition to Cloudflare's status.
ALTER TABLE domains ADD COLUMN proof TEXT;
ALTER TABLE domains ADD COLUMN claimed_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE domains ADD COLUMN checked_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE domains ADD COLUMN removing INTEGER NOT NULL DEFAULT 0;
CREATE INDEX domains_by_shop ON domains(shop_id);
CREATE INDEX domains_by_check ON domains(removing, checked_at);
-- Require fresh verification before serving pre-migration entries.
UPDATE domains SET ownership_verified=0, certificate_active=0, valid_until=0;

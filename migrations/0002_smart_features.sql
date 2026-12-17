-- Additive only: preserves every request, team and status history from 0.1.
ALTER TABLE rescue_teams ADD COLUMN latitude REAL CHECK(latitude BETWEEN -90 AND 90);
ALTER TABLE rescue_teams ADD COLUMN longitude REAL CHECK(longitude BETWEEN -180 AND 180);
ALTER TABLE rescue_teams ADD COLUMN location_at INTEGER;
CREATE TABLE rescue_attachments(request_id TEXT PRIMARY KEY REFERENCES rescue_requests(id), object_key TEXT NOT NULL UNIQUE, size_bytes INTEGER NOT NULL CHECK(size_bytes BETWEEN 4 AND 614400), created_at INTEGER NOT NULL);
CREATE TABLE rescue_feedback(request_id TEXT PRIMARY KEY REFERENCES rescue_requests(id), rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), comment TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL);
CREATE TABLE rescue_share_tokens(token_hash TEXT PRIMARY KEY, request_id TEXT NOT NULL REFERENCES rescue_requests(id), expires_at INTEGER NOT NULL);
CREATE INDEX rescue_share_expiry ON rescue_share_tokens(expires_at);

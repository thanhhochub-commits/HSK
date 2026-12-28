-- Pinned messages of private talks and groups, in the same Cloudflare D1 database (after chat-d1-2.sql).
CREATE TABLE IF NOT EXISTS pinned(r TEXT NOT NULL, i INTEGER NOT NULL, u TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY(r,i));

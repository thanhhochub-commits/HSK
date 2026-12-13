-- LEGACY V1 ONLY: not required or used in Free AI V2. Do not provision for V2.
-- Run once in the dedicated D1 database. Stores quota reservations only, not answers or recordings.
CREATE TABLE IF NOT EXISTS hsk_ai_usage (
 day TEXT NOT NULL, uid TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('text','speech')), hash TEXT NOT NULL, units INTEGER NOT NULL CHECK(units>0), PRIMARY KEY(day,uid,kind,hash)
);
CREATE INDEX IF NOT EXISTS hsk_ai_usage_day_uid ON hsk_ai_usage(day,uid,kind);

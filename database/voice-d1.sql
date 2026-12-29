-- Readings made by functions/api/voice.js, one row per text.
CREATE TABLE IF NOT EXISTS voice(k TEXT NOT NULL UNIQUE,d BLOB NOT NULL,t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS voice_t ON voice(t);

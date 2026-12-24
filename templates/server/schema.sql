-- Reference schema for an event tracker Space.
-- Mirrors the data the real instances keep; adapt table/column names to
-- the host runtime, keep the invariants (dedupe identity, alert state,
-- starred events surviving subject removal).

CREATE TABLE subjects (
  slug          TEXT PRIMARY KEY,
  name          TEXT NOT NULL,             -- official styling
  original_name TEXT,
  search_terms  TEXT,                      -- local-language names for regional search
  color         TEXT NOT NULL,
  image_url     TEXT,                      -- official artwork, fetched at runtime
  sort_order    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE events (
  dedupe_key     TEXT PRIMARY KEY,         -- subject|normalised title|start date
  subject_slug   TEXT NOT NULL,
  region         TEXT NOT NULL,            -- japan | hong-kong | shanghai
  kind           TEXT NOT NULL,
  title          TEXT NOT NULL,
  title_original TEXT,
  start_date     TEXT NOT NULL,            -- ISO date
  end_date       TEXT,
  date_label     TEXT,                     -- irregular schedules
  venue          TEXT,
  city           TEXT,
  summary        TEXT NOT NULL,
  ticket_note    TEXT,
  ticket_baseline TEXT,                    -- ticket info known when starred
  source_name    TEXT NOT NULL,
  source_url     TEXT NOT NULL,            -- this event's own specific page
  image_url      TEXT,
  saved          INTEGER NOT NULL DEFAULT 0,
  first_seen_at  TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX events_subject ON events (subject_slug, start_date);
CREATE INDEX events_region  ON events (region, start_date);

CREATE TABLE alerts (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  kind         TEXT NOT NULL,              -- new-event | ticket-new | ticket-changed
  dedupe_key   TEXT NOT NULL,
  subject_slug TEXT NOT NULL,
  event_title  TEXT NOT NULL,
  message      TEXT NOT NULL,
  source_url   TEXT NOT NULL,
  read         INTEGER NOT NULL DEFAULT 0,
  notified     INTEGER NOT NULL DEFAULT 0, -- already sent in the morning message
  created_at   TEXT NOT NULL
);
CREATE INDEX alerts_unread ON alerts (read, notified);

CREATE TABLE refresh_status (
  id           INTEGER PRIMARY KEY CHECK (id = 1),
  as_of        TEXT,                       -- last successful refresh
  attempted_at TEXT,
  running      INTEGER NOT NULL DEFAULT 0,
  error        TEXT
);

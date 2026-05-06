CREATE TABLE IF NOT EXISTS time_units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  timestamp TEXT NOT NULL,
  location TEXT,
  latitude REAL,
  longitude REAL,
  created_at TEXT DEFAULT (datetime('now', 'localtime')),
  updated_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS media_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  time_unit_id INTEGER NOT NULL REFERENCES time_units(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK(type IN ('image', 'video', 'gif', 'audio')),
  filename TEXT NOT NULL,
  filepath TEXT NOT NULL,
  order_num INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_time_units_timestamp ON time_units(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_media_time_unit ON media_items(time_unit_id);

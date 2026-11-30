CREATE TABLE IF NOT EXISTS analytics_daily (
 day TEXT NOT NULL,
 visitor_hash TEXT NOT NULL,
 views INTEGER NOT NULL DEFAULT 1,
 country TEXT NOT NULL DEFAULT 'XX',
 referrer TEXT NOT NULL DEFAULT '',
 last_path TEXT NOT NULL DEFAULT '/',
 last_seen TEXT NOT NULL,
 PRIMARY KEY (day, visitor_hash)
);
CREATE INDEX IF NOT EXISTS idx_analytics_daily_day ON analytics_daily(day);

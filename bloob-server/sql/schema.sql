
Create TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'admin'))
);

CREATE TABLE IF NOT EXISTS stats (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    total_kills INTEGER NOT NULL DEFAULT 0,
    best_seconds REAL NOT NULL DEFAULT 0,
    best_level INTEGER NOT NULL DEFAULT 1,
    run_started_at INTEGER
);
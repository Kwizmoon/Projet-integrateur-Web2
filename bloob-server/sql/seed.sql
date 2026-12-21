INSERT OR IGNORE INTO users (username, password_hash, role)
VALUES ('admin', '$2b$10$vr9Vfzt9OXGFxmiyBDj9r.QFNnQ1pJQNGv.GIxDen6rPCPsYZT6/e', 'admin');

INSERT OR IGNORE INTO stats (user_id) SELECT id FROM users;
ALTER TABLE stats ADD COLUMN run_started_at INTEGER;
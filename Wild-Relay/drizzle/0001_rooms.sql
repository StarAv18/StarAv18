CREATE TABLE rooms(code TEXT PRIMARY KEY, host TEXT NOT NULL, guest TEXT, offer TEXT, answer TEXT, h TEXT, g TEXT, expires INTEGER NOT NULL);
CREATE INDEX rooms_expiry ON rooms(expires);

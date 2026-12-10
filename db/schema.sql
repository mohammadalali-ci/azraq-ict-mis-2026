-- Reference design for a future backend (PostgreSQL)
CREATE TABLE sites(id SERIAL PRIMARY KEY, name TEXT UNIQUE NOT NULL);
CREATE TABLE staff(id SERIAL PRIMARY KEY, name TEXT NOT NULL, role TEXT CHECK(role IN('admin','technician','viewer')));
CREATE TABLE assets(id SERIAL PRIMARY KEY, name TEXT NOT NULL, type TEXT, status TEXT, site_id INT REFERENCES sites(id));
CREATE TABLE tickets(id SERIAL PRIMARY KEY, title TEXT NOT NULL, priority TEXT CHECK(priority IN('Critical','High','Medium','Low')),
 status TEXT DEFAULT 'Open', site_id INT REFERENCES sites(id), asset_id INT REFERENCES assets(id),
 assignee_id INT REFERENCES staff(id), created TIMESTAMPTZ DEFAULT now(), resolved TIMESTAMPTZ);
CREATE INDEX ON tickets(status, priority);

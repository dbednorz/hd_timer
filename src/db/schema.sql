-- Structure of src/db/hd_timer.db. Recreate an empty database with:
--   sqlite3 src/db/hd_timer.db < src/db/schema.sql
-- All *_at columns are Unix time in milliseconds, the same format as Date.now().

-- Sausages that can be put on the roller. Changes rarely.
CREATE TABLE available_sausages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  img TEXT NOT NULL
) STRICT;

-- Sausages on the roller right now, one row per card. Changes all the time.
CREATE TABLE roller_sausages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  img TEXT NOT NULL,
  created_at INTEGER NOT NULL
) STRICT;

-- Sausages that were sold or lost.
CREATE TABLE sausage_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  created_at INTEGER, -- NULL when the sausage was never on the roller
  deleted_at INTEGER NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('sold', 'loss'))
) STRICT;

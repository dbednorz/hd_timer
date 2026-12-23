/// <reference types="node" />
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Connect, Plugin } from 'vite';

const DB_PATH = join(import.meta.dirname, 'hd_timer.db');

// Runs in Node, not in the browser. Answers the requests sent by src/ts/api.ts.
const handleRoller: Connect.NextHandleFunction = (req, res, next) => {
  if (req.method !== 'GET') return next();

  let db: DatabaseSync | undefined;

  try {
    db = new DatabaseSync(DB_PATH, { readOnly: true });
    const sausages = db
      .prepare('SELECT id, img, name, created_at FROM roller_sausages')
      .all();

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(sausages));
  } catch (error) {
    next(error);
  } finally {
    db?.close();
  }
};

export function database(): Plugin {
  return {
    name: 'hd-timer-database',
    configureServer(server) {
      server.middlewares.use('/api/roller', handleRoller);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/roller', handleRoller);
    },
  };
}

/// <reference types="node" />
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { json } from 'node:stream/consumers';
import type { Connect, Plugin } from 'vite';
import { MAX_SAUSAGE_LOSS_AMOUNT, MAX_SAUSAGE_NAME_LENGTH } from '../ts/api.ts'; // Node needs the extension

const DB_PATH = join(import.meta.dirname, 'hd_timer.db');

interface HistorySausage {
  name: string;
  created_at: number | null; // null when the sausage was never on the roller
  deleted_at: number;
  state: 'sold' | 'loss';
}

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

const handleAvailable: Connect.NextHandleFunction = (req, res, next) => {
  if (req.method !== 'GET') return next();

  let db: DatabaseSync | undefined;

  try {
    db = new DatabaseSync(DB_PATH, { readOnly: true });
    const sausages = db
      .prepare('SELECT id, name, img FROM available_sausages')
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

const handleHistory: Connect.NextHandleFunction = (req, res, next) => {
  if (req.method !== 'GET') return next();

  let db: DatabaseSync | undefined;

  try {
    db = new DatabaseSync(DB_PATH, { readOnly: true });
    const sausages = db.prepare('SELECT * FROM sausage_history').all();

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(sausages));
  } catch (error) {
    next(error);
  } finally {
    db?.close();
  }
};

// POST /api/roller with { id } as JSON, the id of an available sausage. Answers with the new roller sausage
const handleRollerAdd: Connect.NextHandleFunction = async (req, res, next) => {
  if (req.method !== 'POST') return next();

  // Other websites can't send this type without permission, so they can't add rows
  if (!req.headers['content-type']?.startsWith('application/json')) {
    res.statusCode = 415;
    res.end();
    return;
  }

  let db: DatabaseSync | undefined;

  try {
    const body = (await json(req).catch(() => null)) as { id?: unknown } | null;
    const id = body?.id;

    if (typeof id !== 'number' || !Number.isSafeInteger(id)) {
      res.statusCode = 400;
      res.end();
      return;
    }

    db = new DatabaseSync(DB_PATH);
    const sausage = db
      .prepare(
        'INSERT INTO roller_sausages (name, img, created_at) SELECT name, img, :created_at FROM available_sausages WHERE id = :id RETURNING id, img, name, created_at',
      )
      .get({ id, created_at: Date.now() });

    // Nothing was added, because there is no available sausage with this id
    if (!sausage) {
      res.statusCode = 404;
      res.end();
      return;
    }

    res.statusCode = 201;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(sausage));
  } catch (error) {
    next(error);
  } finally {
    db?.close();
  }
};

// DELETE /api/roller/<id>
const handleRemoval: Connect.NextHandleFunction = (req, res, next) => {
  if (req.method !== 'DELETE') return next();

  let db: DatabaseSync | undefined;

  try {
    const id = Number(req.url?.slice(1)); // Vite cuts off /api/roller, "/5" is left

    db = new DatabaseSync(DB_PATH);
    const { changes } = db
      .prepare('DELETE FROM roller_sausages WHERE id = :id')
      .run({ id });

    res.statusCode = changes === 0 ? 404 : 204;
    res.end();
  } catch (error) {
    next(error);
  } finally {
    db?.close();
  }
};

// POST /api/history with { name, created_at, deleted_at, state, amount } as JSON. Adds one row for each sausage, 1 if there is no amount
const handleAdd: Connect.NextHandleFunction = async (req, res, next) => {
  if (req.method !== 'POST') return next();

  // Other websites can't send this type without permission, so they can't add rows
  if (!req.headers['content-type']?.startsWith('application/json')) {
    res.statusCode = 415;
    res.end();
    return;
  }

  let db: DatabaseSync | undefined;

  try {
    const {
      name,
      created_at,
      deleted_at,
      state,
      amount = 1,
    } = (await json(req)) as HistorySausage & { amount?: unknown };

    if (
      typeof amount !== 'number' ||
      !Number.isInteger(amount) ||
      amount < 1 ||
      amount > MAX_SAUSAGE_LOSS_AMOUNT
    ) {
      res.statusCode = 400;
      res.end();
      return;
    }

    db = new DatabaseSync(DB_PATH);
    const insert = db.prepare(
      'INSERT INTO sausage_history (name, created_at, deleted_at, state) VALUES (:name, :created_at, :deleted_at, :state)',
    );

    // If a row fails, closing the database without COMMIT discards the ones before it
    db.exec('BEGIN IMMEDIATE');
    for (let added = 0; added < amount; added++) {
      insert.run({ name, created_at, deleted_at, state });
    }
    db.exec('COMMIT');

    res.statusCode = 201;
    res.end();
  } catch (error) {
    next(error);
  } finally {
    db?.close();
  }
};

// POST /api/available with { name, img } as JSON. Answers with 400 if the name is empty or too long
const handleAvailableAdd: Connect.NextHandleFunction = async (
  req,
  res,
  next,
) => {
  if (req.method !== 'POST') return next();

  // Other websites can't send this type without permission, so they can't add rows
  if (!req.headers['content-type']?.startsWith('application/json')) {
    res.statusCode = 415;
    res.end();
    return;
  }

  let db: DatabaseSync | undefined;

  try {
    const body = await json(req).catch(() => null);
    const { name, img } = (body ?? {}) as { name?: unknown; img: string };

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name.length > MAX_SAUSAGE_NAME_LENGTH
    ) {
      res.statusCode = 400;
      res.end();
      return;
    }

    db = new DatabaseSync(DB_PATH);
    db.prepare(
      'INSERT INTO available_sausages (name, img) VALUES (:name, :img)',
    ).run({ name, img });

    res.statusCode = 201;
    res.end();
  } catch (error) {
    next(error);
  } finally {
    db?.close();
  }
};

export function addRoutes(middlewares: Connect.Server) {
  middlewares.use('/api/roller', handleRoller);
  middlewares.use('/api/roller', handleRollerAdd);
  middlewares.use('/api/roller', handleRemoval);
  middlewares.use('/api/history', handleHistory);
  middlewares.use('/api/history', handleAdd);
  middlewares.use('/api/available', handleAvailable);
  middlewares.use('/api/available', handleAvailableAdd);
}

export function database(): Plugin {
  return {
    name: 'hd-timer-database',
    // npm run dev
    configureServer(server) {
      addRoutes(server.middlewares);
    },
    // npm run preview
    configurePreviewServer(server) {
      addRoutes(server.middlewares);
    },
  };
}

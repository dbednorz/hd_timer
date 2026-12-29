// Database of the iOS and Android apps. There is no server there, so the SQL runs on the device through cordova-sqlite-storage.
// api.ts is also loaded by Node, so nothing here can use the browser or the plugin before a function is called.
import type {
  AvailableSausage,
  HistorySausage,
  RemovalState,
  RollerSausage,
} from './api.ts';

// Only the parts of the plugin that are used here
interface SQLiteDatabase {
  executeSql(
    query: string,
    params: unknown[],
    onSuccess: (result: SQLiteResult) => void,
    onError: (error: Error) => void,
  ): void;
  // Runs all statements in one transaction
  sqlBatch(
    statements: (string | [query: string, params: unknown[]])[],
    onSuccess: () => void,
    onError: (error: Error) => void,
  ): void;
  // An error thrown in a callback discards the whole transaction
  transaction(
    run: (tx: SQLiteTransaction) => void,
    onError: (error: Error) => void,
    onSuccess: () => void,
  ): void;
}

interface SQLiteTransaction {
  executeSql(
    query: string,
    params: unknown[],
    onSuccess?: (tx: SQLiteTransaction, result: SQLiteResult) => void,
  ): void;
}

interface SQLiteResult {
  rows: { length: number; item(index: number): unknown };
  rowsAffected: number;
}

//TODO: review Window interface
declare global {
  interface Window {
    sqlitePlugin?: {
      openDatabase(
        options: { name: string; iosDatabaseLocation: string },
        onSuccess: (db: SQLiteDatabase) => void,
        onError: (error: Error) => void,
      ): void;
    };
  }
}

// Runs on every start, so it can't change a database that is already filled
const SETUP = [
  // The same tables as in src/db/schema.sql
  `CREATE TABLE IF NOT EXISTS available_sausages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    img TEXT NOT NULL
  ) STRICT`,
  `CREATE TABLE IF NOT EXISTS roller_sausages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    img TEXT NOT NULL,
    created_at INTEGER NOT NULL
  ) STRICT`,
  `CREATE TABLE IF NOT EXISTS sausage_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at INTEGER,
    deleted_at INTEGER NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('sold', 'loss'))
  ) STRICT`,
  `INSERT INTO available_sausages (name, img)
  SELECT column1, column2 FROM (VALUES
    ('Cheddar', '/images/cheddar.svg'),
    ('Kabanos', '/images/kabanos.svg'),
    ('Kolorowy pieprz', '/images/kolorowy-pieprz.svg'),
    ('Mega kabanos', '/images/mega-kabanos.svg'),
    ('Papryka', '/images/papryka.svg'),
    ('Parowka', '/images/parowka.svg'),
    ('Tyrolska', '/images/tyrolska.svg')
  ) WHERE NOT EXISTS (SELECT 1 FROM available_sausages)`,
];

const ADD_TO_HISTORY =
  'INSERT INTO sausage_history (name, created_at, deleted_at, state) VALUES (?, ?, ?, ?)';

let database: Promise<SQLiteDatabase> | undefined;

// Checks if this is an iOS app
export function isIosApp(): boolean {
  return location.protocol === 'app:';
}

// Checks if this is an Android app. Cordova serves it from https://localhost, so a website served over HTTPS would match too.
export function is_android_app(): boolean {
  return location.protocol === 'https:';
}

// cordova.js exists only in the iOS and Android apps, so it's loaded here instead of in index.html
function loadPlugin(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.sqlitePlugin) return resolve();

    document.addEventListener('deviceready', () => resolve(), { once: true });

    const script = document.createElement('script');
    script.src = '/cordova.js';
    script.onerror = () => reject(new Error('Could not load cordova.js'));
    document.head.append(script);
  });
}

async function openDatabase(): Promise<SQLiteDatabase> {
  await loadPlugin();

  const db = await new Promise<SQLiteDatabase>((resolve, reject) => {
    if (!window.sqlitePlugin) {
      return reject(new Error('cordova-sqlite-storage is not installed'));
    }

    // Library is included in the backups of an iOS device. Android ignores this location.
    window.sqlitePlugin.openDatabase(
      { name: 'hd_timer.db', iosDatabaseLocation: 'Library' },
      resolve,
      reject,
    );
  });

  await new Promise<void>((resolve, reject) => {
    db.sqlBatch(SETUP, resolve, reject);
  });

  return db;
}

// Opens the database once. After an error the next call tries again.
function getDatabase(): Promise<SQLiteDatabase> {
  database ??= openDatabase().catch((error) => {
    database = undefined;
    throw error;
  });

  return database;
}

async function runQuery<Row>(
  query: string,
  params: unknown[] = [],
): Promise<Row[]> {
  const db = await getDatabase();

  const { rows } = await new Promise<SQLiteResult>((resolve, reject) => {
    db.executeSql(query, params, resolve, reject);
  });

  return Array.from({ length: rows.length }, (_, i) => rows.item(i) as Row);
}

export function selectAvailableSausages(): Promise<AvailableSausage[]> {
  return runQuery('SELECT id, name, img FROM available_sausages');
}

export function selectRollerSausages(): Promise<RollerSausage[]> {
  return runQuery('SELECT id, img, name, created_at FROM roller_sausages');
}

export function selectSausageHistory(): Promise<HistorySausage[]> {
  return runQuery(
    'SELECT id, name, created_at, deleted_at, state FROM sausage_history',
  );
}

// Copies an available sausage to the roller and returns the new row
export async function insertRollerSausage(
  availableId: number,
): Promise<RollerSausage> {
  const [sausage] = await runQuery<RollerSausage>(
    'INSERT INTO roller_sausages (name, img, created_at) SELECT name, img, ? FROM available_sausages WHERE id = ? RETURNING id, img, name, created_at',
    [Date.now(), availableId],
  );

  if (!sausage) {
    throw new Error(`There is no available sausage with the id ${availableId}`);
  }

  return sausage;
}

export async function insertAvailableSausage(
  name: string,
  img: string,
): Promise<void> {
  await runQuery('INSERT INTO available_sausages (name, img) VALUES (?, ?)', [
    name,
    img,
  ]);
}

// Either the sausage leaves the roller and is in the history, or nothing changes
export async function moveToHistory(
  sausage: RollerSausage,
  state: RemovalState,
): Promise<void> {
  const db = await getDatabase();

  await new Promise<void>((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          'DELETE FROM roller_sausages WHERE id = ?',
          [sausage.id],
          (_, { rowsAffected }) => {
            if (rowsAffected === 0) {
              throw new Error('The sausage is not on the roller');
            }
          },
        );
        tx.executeSql(ADD_TO_HISTORY, [
          sausage.name,
          sausage.created_at,
          Date.now(),
          state,
        ]);
      },
      reject,
      resolve,
    );
  });
}

// Adds one row for each lost sausage, either all of them or none
export async function insertLosses(
  name: string,
  amount: number,
): Promise<void> {
  const db = await getDatabase();
  const state: RemovalState = 'loss';
  const params = [name, null, Date.now(), state];

  await new Promise<void>((resolve, reject) => {
    db.sqlBatch(
      Array.from({ length: amount }, () => [ADD_TO_HISTORY, params]),
      resolve,
      reject,
    );
  });
}

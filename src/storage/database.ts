import * as SQLite from 'expo-sqlite';
import type { PersonalSummary, WorkSession } from '@/types';
import { productivity } from '@/utils/format';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function database() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('workshop_worklog.db');
  }
  return databasePromise;
}

export async function initDatabase() {
  const db = await database();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS work_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      worker_name TEXT NOT NULL,
      shift TEXT NOT NULL,
      product_code TEXT NOT NULL,
      product_name TEXT NOT NULL,
      started_at TEXT NOT NULL,
      ended_at TEXT NOT NULL,
      duration_sec INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      units_per_hour REAL NOT NULL,
      sync_status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_work_sessions_user_started
      ON work_sessions(user_id, started_at DESC);
    CREATE INDEX IF NOT EXISTS idx_work_sessions_product
      ON work_sessions(product_code, product_name);
  `);
}

function mapRow(row: Record<string, unknown>): WorkSession {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    workerName: String(row.worker_name),
    shift: String(row.shift) as WorkSession['shift'],
    productCode: String(row.product_code),
    productName: String(row.product_name),
    startedAt: String(row.started_at),
    endedAt: String(row.ended_at),
    durationSec: Number(row.duration_sec),
    quantity: Number(row.quantity),
    unitsPerHour: Number(row.units_per_hour),
    syncStatus: String(row.sync_status) as WorkSession['syncStatus'],
    createdAt: String(row.created_at)
  };
}

export async function insertLocalSession(session: WorkSession) {
  const db = await database();
  await db.runAsync(
    `INSERT OR REPLACE INTO work_sessions
    (id, user_id, worker_name, shift, product_code, product_name, started_at, ended_at,
     duration_sec, quantity, units_per_hour, sync_status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [session.id, session.userId, session.workerName, session.shift, session.productCode,
      session.productName, session.startedAt, session.endedAt, session.durationSec,
      session.quantity, session.unitsPerHour, session.syncStatus, session.createdAt]
  );
}

export async function listLocalSessions(userId: string, search = '') {
  const db = await database();
  const term = `%${search.trim().toLowerCase()}%`;
  const rows = await db.getAllAsync<Record<string, unknown>>(
    `SELECT * FROM work_sessions
     WHERE user_id = ? AND (LOWER(product_name) LIKE ? OR LOWER(product_code) LIKE ?)
     ORDER BY started_at DESC`,
    [userId, term, term]
  );
  return rows.map(mapRow);
}

export async function getLocalSession(id: string) {
  const db = await database();
  const row = await db.getFirstAsync<Record<string, unknown>>(
    'SELECT * FROM work_sessions WHERE id = ?', [id]
  );
  return row ? mapRow(row) : null;
}

export async function updateLocalQuantity(id: string, quantity: number) {
  const existing = await getLocalSession(id);
  if (!existing) throw new Error('Sesi lokal tidak ditemukan.');
  const db = await database();
  const unitsPerHour = productivity(quantity, existing.durationSec);
  await db.runAsync(
    `UPDATE work_sessions SET quantity = ?, units_per_hour = ?, sync_status = 'pending' WHERE id = ?`,
    [quantity, unitsPerHour, id]
  );
  return { ...existing, quantity, unitsPerHour, syncStatus: 'pending' as const };
}

export async function markSessionSynced(id: string) {
  const db = await database();
  await db.runAsync(`UPDATE work_sessions SET sync_status = 'synced' WHERE id = ?`, [id]);
}

export async function deleteLocalSession(id: string) {
  const db = await database();
  await db.runAsync('DELETE FROM work_sessions WHERE id = ?', [id]);
}

export async function getPersonalSummaryToday(userId: string): Promise<PersonalSummary> {
  const db = await database();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const row = await db.getFirstAsync<Record<string, unknown>>(
    `SELECT COUNT(*) AS sessions,
            COALESCE(SUM(quantity), 0) AS total_quantity,
            COALESCE(SUM(duration_sec), 0) AS total_duration_sec
     FROM work_sessions
     WHERE user_id = ? AND started_at >= ?`,
    [userId, start.toISOString()]
  );
  return {
    sessions: Number(row?.sessions ?? 0),
    totalQuantity: Number(row?.total_quantity ?? 0),
    totalDurationSec: Number(row?.total_duration_sec ?? 0)
  };
}

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { DatabaseSchema } from './seed';

// Every collection is stored as one Supabase table named bts_<collection>:
//   id text primary key, pos integer (array order), data jsonb (the record), updated_at
export const COLLECTIONS = [
  'profiles',
  'user_roles',
  'brands',
  'categories',
  'products',
  'product_images',
  'accessories',
  'accessory_images',
  'inventory',
  'repair_requests',
  'repair_request_images',
  'rental_interest',
  'contact_messages',
  'reviews',
  'banners',
  'activity_log',
] as const;

const SETTINGS_TABLE = 'bts_site_settings';
const SETTINGS_ID = 'main';
const PAGE = 1000;
const CHUNK = 200;
export const STORAGE_BUCKET = 'uploads';

export type Snapshot = Map<string, Map<string, string>>;
interface Row {
  id: string;
  pos: number;
  data: unknown;
}

export function createSupabaseClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key || !/^https?:\/\//.test(url) || key.startsWith('YOUR_') || key.startsWith('MY_')) {
    return null;
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function tableRows(state: DatabaseSchema): Map<string, Row[]> {
  const out = new Map<string, Row[]>();
  for (const name of COLLECTIONS) {
    const list = state[name] as Array<{ id: string }>;
    out.set(
      `bts_${name}`,
      list.map((item, pos) => ({ id: item.id, pos, data: item })),
    );
  }
  out.set(SETTINGS_TABLE, [{ id: SETTINGS_ID, pos: 0, data: state.site_settings }]);
  return out;
}

const fingerprint = (row: Row) => JSON.stringify([row.pos, row.data]);

export function buildSnapshot(state: DatabaseSchema): Snapshot {
  const snap: Snapshot = new Map();
  for (const [table, rows] of tableRows(state)) {
    snap.set(table, new Map(rows.map((r) => [r.id, fingerprint(r)])));
  }
  return snap;
}

async function fetchAll(client: SupabaseClient, table: string): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(table)
      .select('id,pos,data')
      .order('pos', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`Supabase read of ${table} failed: ${error.message}`);
    rows.push(...((data ?? []) as Row[]));
    if (!data || data.length < PAGE) break;
  }
  return rows;
}

/** Returns null when the remote database has no data yet (first run). */
export async function loadRemote(client: SupabaseClient): Promise<DatabaseSchema | null> {
  const loaded: Record<string, Row[]> = {};
  for (const name of COLLECTIONS) loaded[name] = await fetchAll(client, `bts_${name}`);
  if (loaded.profiles.length === 0) return null;

  const settingsRows = await fetchAll(client, SETTINGS_TABLE);
  if (settingsRows.length === 0) {
    throw new Error('Supabase table bts_site_settings is empty but other data exists. Refusing to start.');
  }
  const state: Record<string, unknown> = { site_settings: settingsRows[0].data };
  for (const name of COLLECTIONS) state[name] = loaded[name].map((r) => r.data);
  return state as unknown as DatabaseSchema;
}

/** Writes only rows that changed since `snapshot`, and removes rows that no longer exist. */
export async function syncChanges(client: SupabaseClient, state: DatabaseSchema, snapshot: Snapshot): Promise<void> {
  for (const [table, rows] of tableRows(state)) {
    const known = snapshot.get(table) ?? new Map<string, string>();
    const next = new Map(rows.map((r) => [r.id, fingerprint(r)]));

    const changed = rows.filter((r) => known.get(r.id) !== next.get(r.id));
    const removed = [...known.keys()].filter((id) => !next.has(id));

    for (let i = 0; i < changed.length; i += CHUNK) {
      const batch = changed.slice(i, i + CHUNK).map((r) => ({ ...r, updated_at: new Date().toISOString() }));
      const { error } = await client.from(table).upsert(batch, { onConflict: 'id' });
      if (error) throw new Error(`Supabase write to ${table} failed: ${error.message}`);
    }
    for (let i = 0; i < removed.length; i += CHUNK) {
      const { error } = await client.from(table).delete().in('id', removed.slice(i, i + CHUNK));
      if (error) throw new Error(`Supabase delete from ${table} failed: ${error.message}`);
    }
    snapshot.set(table, next);
  }
}

export async function uploadToStorage(
  client: SupabaseClient,
  filename: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const { error } = await client.storage.from(STORAGE_BUCKET).upload(filename, buffer, { contentType, upsert: false });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);
  return client.storage.from(STORAGE_BUCKET).getPublicUrl(filename).data.publicUrl;
}

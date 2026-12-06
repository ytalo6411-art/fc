import { supabase, SUPABASE_CONFIGURED } from './supabase';
import type { TableName } from './types';

/**
 * Camada de dados do BAIRRO FC.
 * - Com Supabase configurado: usa PostgreSQL real (fonte principal).
 * - Sem credenciais: adaptador local (localStorage) para desenvolvimento offline,
 *   claramente identificado na interface. Não é usado quando o Supabase está ativo.
 */

type Row = Record<string, unknown>;

function localKey(table: string) { return `bfc_local_${table}`; }

function localRead(table: string): Row[] {
  try { return JSON.parse(localStorage.getItem(localKey(table)) ?? '[]'); } catch { return []; }
}
function localWrite(table: string, rows: Row[]) {
  localStorage.setItem(localKey(table), JSON.stringify(rows));
}
function uid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0; const v = c === 'x' ? r : (r & 0x3) | 0x8; return v.toString(16);
  });
}

export interface ListOpts {
  eq?: Record<string, unknown>;
  order?: string;
  ascending?: boolean;
  limit?: number;
  single?: boolean;
}

export async function dbList<T = Row>(table: TableName, opts: ListOpts = {}): Promise<T[]> {
  if (SUPABASE_CONFIGURED && supabase) {
    let q = supabase.from(table).select('*');
    if (opts.eq) for (const [k, v] of Object.entries(opts.eq)) q = q.eq(k, v as never);
    if (opts.order) q = q.order(opts.order, { ascending: opts.ascending ?? true });
    if (opts.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []) as T[];
  }
  let rows = localRead(table);
  if (opts.eq) rows = rows.filter((r) => Object.entries(opts.eq!).every(([k, v]) => r[k] === v));
  if (opts.order) rows = [...rows].sort((a, b) => {
    const av = String(a[opts.order!] ?? ''), bv = String(b[opts.order!] ?? '');
    return opts.ascending === false ? bv.localeCompare(av) : av.localeCompare(bv);
  });
  if (opts.limit) rows = rows.slice(0, opts.limit);
  return rows as T[];
}

export async function dbGet<T = Row>(table: TableName, id: string): Promise<T | null> {
  const rows = await dbList<T>(table, { eq: { id } as Record<string, unknown> });
  if (rows.length) return rows[0];
  // tabelas com PK diferente de id
  const all = await dbList<T>(table);
  return all.find((r) => (r as Row).user_id === id || (r as Row).key === id) ?? null;
}

/** Tabelas que possuem a coluna `created_at` (as demais não aceitam o campo). */
const WITH_CREATED = new Set<TableName>([
  'profiles', 'user_roles', 'player_profiles', 'professional_profiles', 'academies',
  'academy_members', 'teams', 'categories', 'guardian_links', 'invitations', 'enrollments',
  'training_sessions', 'exercises', 'tactical_boards', 'matches', 'match_players',
  'evaluations', 'evaluation_tests', 'player_attributes', 'overall_history', 'badges',
  'appointments', 'attendance', 'reports', 'notifications', 'documents',
  'scouting_lists', 'scouting_observations', 'consent_records', 'audit_logs',
]);
/** Tabelas que possuem a coluna `updated_at`. */
const WITH_UPDATED = new Set<TableName>([
  'profiles', 'player_profiles', 'professional_profiles', 'academies',
  'teams', 'training_sessions', 'tactical_boards', 'matches', 'uniforms', 'appointments',
]);

export async function dbInsert<T = Row>(table: TableName, row: Row): Promise<T> {
  const now = new Date().toISOString();
  const payload: Row = { ...row };
  if (!('id' in payload) && !['profiles', 'player_profiles', 'professional_profiles', 'app_settings'].includes(table)) payload.id = uid();
  if (WITH_CREATED.has(table) && !('created_at' in payload)) payload.created_at = now;
  if (WITH_UPDATED.has(table) && !('updated_at' in payload)) payload.updated_at = now;
  if (SUPABASE_CONFIGURED && supabase) {
    const { data, error } = await supabase.from(table).insert(payload).select().single();
    if (error) throw new Error(error.message);
    return data as T;
  }
  const rows = localRead(table);
  rows.push(payload);
  localWrite(table, rows);
  return payload as T;
}

/** Coluna-chave por tabela (tabelas sem coluna `id`). */
function keyColumn(table: TableName): string {
  if (table === 'player_profiles' || table === 'professional_profiles') return 'user_id';
  if (table === 'app_settings') return 'key';
  return 'id';
}

export async function dbUpdate(table: TableName, id: string, patch: Row): Promise<void> {
  if (SUPABASE_CONFIGURED && supabase) {
    const { error } = await supabase.from(table).update(patch).eq(keyColumn(table) as never, id);
    if (error) throw new Error(error.message);
    return;
  }
  const rows = localRead(table);
  const i = rows.findIndex((r) => r.id === id || r.user_id === id || r.key === id);
  if (i >= 0) { rows[i] = { ...rows[i], ...patch, updated_at: new Date().toISOString() }; localWrite(table, rows); }
}

export async function dbUpsert(table: TableName, row: Row): Promise<void> {
  if (SUPABASE_CONFIGURED && supabase) {
    const { error } = await supabase.from(table).upsert(row);
    if (error) throw new Error(error.message);
    return;
  }
  const rows = localRead(table);
  const key = (row.user_id as string) ?? (row.key as string) ?? (row.id as string);
  const i = rows.findIndex((r) => (r.user_id ?? r.key ?? r.id) === key);
  if (i >= 0) rows[i] = { ...rows[i], ...row }; else rows.push(row);
  localWrite(table, rows);
}

export async function dbRemove(table: TableName, id: string): Promise<void> {
  if (SUPABASE_CONFIGURED && supabase) {
    const { error } = await supabase.from(table).delete().eq(keyColumn(table) as never, id);
    if (error) throw new Error(error.message);
    return;
  }
  localWrite(table, localRead(table).filter((r) => r.id !== id));
}

export async function dbSetting(key: string): Promise<unknown> {
  const rows = await dbList('app_settings', { eq: { key } });
  return rows[0]?.value ?? null;
}

export async function notify(userId: string, title: string, body: string, type = 'info'): Promise<void> {
  try {
    if (SUPABASE_CONFIGURED && supabase) {
      // função security definer: permite notificar outro usuário respeitando RLS
      const { error } = await supabase.rpc('send_notification', {
        p_user_id: userId, p_title: title, p_body: body, p_type: type,
      });
      if (error) throw new Error(error.message);
    } else {
      await dbInsert('notifications', { user_id: userId, title, body, type });
    }
  } catch { /* silencioso: notificação não pode bloquear a operação principal */ }
}

export async function audit(actor: string | null, action: string, entityType: string, entityId?: string): Promise<void> {
  try { await dbInsert('audit_logs', { actor_user_id: actor, action, entity_type: entityType, entity_id: entityId ?? null, metadata: {} }); } catch { /* silencioso */ }
}

/** Upload de imagem: Supabase Storage quando configurado; dataURL local caso contrário. */
export async function uploadImage(bucket: 'avatars' | 'crests' | 'documents', file: File, path: string): Promise<string> {
  if (SUPABASE_CONFIGURED && supabase) {
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

/** Altera papel/admin de um usuário (apenas administradores; função security definer no banco). */
export async function adminSetUser(userId: string, role: string, isAdmin: boolean | null = null): Promise<void> {
  if (SUPABASE_CONFIGURED && supabase) {
    const { error } = await supabase.rpc('admin_set_user', { p_user_id: userId, p_role: role, p_is_admin: isAdmin });
    if (error) throw new Error(error.message);
    return;
  }
  const profiles = localRead('profiles');
  const idx = profiles.findIndex((p) => p.id === userId);
  if (idx === -1) throw new Error('user not found');
  profiles[idx] = { ...profiles[idx], role, is_admin: isAdmin ?? profiles[idx].is_admin };
  localWrite('profiles', profiles);
}

/** Upload de documento para o bucket privado `documents` (retorna o caminho interno). */
export async function uploadDocument(path: string, file: File): Promise<string> {
  if (SUPABASE_CONFIGURED && supabase) {
    const { error } = await supabase.storage.from('documents').upload(path, file, { upsert: true });
    if (error) throw new Error(error.message);
    return path;
  }
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('falha ao ler arquivo'));
    r.readAsDataURL(file);
  });
}

/** Resolve a URL de um documento: link externo direto, dataURL local ou URL assinada (bucket privado). */
export async function resolveDocumentUrl(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  if (SUPABASE_CONFIGURED && supabase) {
    const { data, error } = await supabase.storage.from('documents').createSignedUrl(url, 3600);
    if (error) return null;
    return data.signedUrl;
  }
  return null;
}

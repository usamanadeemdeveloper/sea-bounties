import { DatabaseError, toAppError } from '@/lib/errors/appError';
import { createSupabaseAdminClient, isDefaultOwnerEmail } from './admin';
import type { Database } from './database.types';
import { createSupabasePublicClient, createSupabaseServerClient } from './server';

export { isDefaultOwnerEmail };

export type SupabaseClientMode = 'admin' | 'server' | 'public' | 'privileged';
export type TypedSupabaseClient = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;
export type PublicTableName = keyof Database['public']['Tables'];
type TableInsert<T extends PublicTableName> = Database['public']['Tables'][T]['Insert'];
type TableUpdate<T extends PublicTableName> = Database['public']['Tables'][T]['Update'];

export async function getSupabaseClient(
  client: SupabaseClientMode
): Promise<TypedSupabaseClient | null> {
  if (client === 'admin') return createSupabaseAdminClient();
  if (client === 'public') return createSupabasePublicClient();
  if (client === 'privileged') {
    return (
      createSupabaseAdminClient() ??
      ((await createSupabaseServerClient()) as unknown as TypedSupabaseClient | null)
    );
  }
  return (await createSupabaseServerClient()) as unknown as TypedSupabaseClient | null;
}

export function requireAdminSupabase() {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    throw new DatabaseError('Supabase admin client is not configured.');
  }
  return supabase;
}

export async function requireServerSupabase() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    throw new DatabaseError('Supabase server client is not configured.');
  }
  return supabase;
}

export function unwrapOrThrow<T>(
  result: { data: T | null; error: unknown },
  context: string,
  fallbackMessage?: string
): T {
  if (result.error) {
    throw toAppError(result.error, context, fallbackMessage);
  }
  if (result.data === null) {
    throw new DatabaseError(fallbackMessage ?? 'Requested record was not found.');
  }
  return result.data;
}

export interface FetchOrderedTableOptions<TRow, TResult> {
  table: PublicTableName;
  select: string;
  orderBy: string;
  ascending?: boolean;
  limit: number;
  eq?: Record<string, string | number | boolean>;
  fallback: TResult[] | (() => TResult[]);
  mapRow: (row: TRow) => TResult;
  client?: SupabaseClientMode;
}

export async function fetchOrderedTable<TRow, TResult>({
  table,
  select,
  orderBy,
  ascending = true,
  limit,
  eq,
  fallback,
  mapRow,
  client = 'server',
}: FetchOrderedTableOptions<TRow, TResult>): Promise<TResult[]> {
  const resolveFallback = () =>
    typeof fallback === 'function' ? fallback() : fallback;

  const supabase = await getSupabaseClient(client);
  if (!supabase) {
    return resolveFallback();
  }

  let query = supabase.from(table).select(select);
  if (eq) {
    for (const [column, value] of Object.entries(eq)) {
      query = query.eq(column, value);
    }
  }

  const { data, error } = await query
    .order(orderBy, { ascending })
    .limit(limit);

  if (error || !data || data.length === 0) {
    return resolveFallback();
  }

  return (data as unknown as TRow[]).map(mapRow);
}

export async function fetchSingleRow<TRow>({
  table,
  select,
  eq,
  orderBy,
  ascending = true,
  client = 'server',
}: {
  table: PublicTableName;
  select: string;
  eq: Record<string, string | number | boolean>;
  orderBy?: string;
  ascending?: boolean;
  client?: SupabaseClientMode;
}): Promise<TRow | null> {
  const supabase = await getSupabaseClient(client);
  if (!supabase) return null;

  let query = supabase.from(table).select(select);
  for (const [column, value] of Object.entries(eq)) {
    query = query.eq(column, value);
  }
  if (orderBy) {
    query = query.order(orderBy, { ascending }).limit(1);
  }

  const { data, error } = await query.maybeSingle();
  if (error || !data) return null;

  return data as unknown as TRow;
}

export async function insertRow<T extends PublicTableName>({
  table,
  values,
  client = 'server',
  context = `insert:${String(table)}`,
}: {
  table: T;
  values: TableInsert<T> | TableInsert<T>[];
  client?: 'admin' | 'server';
  context?: string;
}): Promise<void> {
  const supabase =
    client === 'admin' ? requireAdminSupabase() : await requireServerSupabase();

  const { error } = await supabase.from(table).insert(values as never);
  if (error) {
    throw toAppError(error, context);
  }
}

export async function insertAndSelectId<T extends PublicTableName>({
  table,
  values,
  client = 'server',
  context = `insertAndSelectId:${String(table)}`,
}: {
  table: T;
  values: TableInsert<T>;
  client?: 'admin' | 'server';
  context?: string;
}): Promise<string> {
  const supabase =
    client === 'admin' ? requireAdminSupabase() : await requireServerSupabase();

  const { data, error } = await supabase
    .from(table)
    .insert(values as never)
    .select('id')
    .single();

  const row = unwrapOrThrow<{ id: string }>(
    { data: data as { id: string } | null, error },
    context,
    `Could not create ${String(table)} record.`
  );
  return row.id;
}

export async function updateById<T extends PublicTableName>({
  table,
  id,
  values,
  client = 'admin',
  context = `update:${String(table)}`,
}: {
  table: T;
  id: string;
  values: TableUpdate<T>;
  client?: 'admin' | 'server';
  context?: string;
}): Promise<void> {
  const supabase =
    client === 'admin' ? requireAdminSupabase() : await requireServerSupabase();

  const { error } = await supabase
    .from(table)
    .update(values as never)
    .eq('id' as never, id as never);

  if (error) {
    throw toAppError(error, context);
  }
}

export async function updateWhere<T extends PublicTableName>({
  table,
  values,
  eq,
  neq,
  client = 'server',
  context = `updateWhere:${String(table)}`,
}: {
  table: T;
  values: TableUpdate<T>;
  eq: Record<string, string | number | boolean>;
  neq?: Record<string, string | number | boolean>;
  client?: 'admin' | 'server';
  context?: string;
}): Promise<void> {
  const supabase =
    client === 'admin' ? requireAdminSupabase() : await requireServerSupabase();

  let query = supabase.from(table).update(values as never);
  for (const [column, value] of Object.entries(eq)) {
    query = query.eq(column as never, value as never);
  }
  if (neq) {
    for (const [column, value] of Object.entries(neq)) {
      query = query.neq(column as never, value as never);
    }
  }

  const { error } = await query;
  if (error) {
    throw toAppError(error, context);
  }
}

export async function deleteWhere<T extends PublicTableName>({
  table,
  eq,
  client = 'server',
  context = `deleteWhere:${String(table)}`,
}: {
  table: T;
  eq: Record<string, string | number | boolean>;
  client?: 'admin' | 'server';
  context?: string;
}): Promise<void> {
  const supabase =
    client === 'admin' ? requireAdminSupabase() : await requireServerSupabase();

  let query = supabase.from(table).delete();
  for (const [column, value] of Object.entries(eq)) {
    query = query.eq(column as never, value as never);
  }

  const { error } = await query;
  if (error) {
    throw toAppError(error, context);
  }
}

export async function upsertRow<T extends PublicTableName>({
  table,
  values,
  onConflict,
  client = 'server',
  context = `upsert:${String(table)}`,
}: {
  table: T;
  values: TableInsert<T>;
  onConflict?: string;
  client?: 'admin' | 'server' | 'privileged';
  context?: string;
}): Promise<void> {
  const supabase =
    client === 'admin'
      ? requireAdminSupabase()
      : client === 'privileged'
        ? (await getSupabaseClient('privileged')) ?? requireAdminSupabase()
        : await requireServerSupabase();

  const { error } = await supabase
    .from(table)
    .upsert(values as never, onConflict ? { onConflict } : undefined);

  if (error) {
    throw toAppError(error, context);
  }
}

export async function listAdminAuthUsers({
  page = 1,
  perPage = 200,
}: {
  page?: number;
  perPage?: number;
} = {}) {
  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return { configured: false as const, users: [] };
  }

  const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage });
  if (error || !data?.users) {
    return { configured: true as const, users: [] };
  }

  return { configured: true as const, users: data.users };
}

import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { ErrorLogCursor } from "@/types/manager-error-log";
import type { Database, Json } from "@/types/supabase";

type Supabase = SupabaseClient<Database>;

/** Full row (details dialog). */
const ERROR_LOG_COLUMNS =
  "id, level, source, scope, message, error_name, error_code, stack, digest, route, method, status_code, user_id, metadata, created_at";

/** Manager list — omit stack (can be large); details load it by id. */
const ERROR_LOG_LIST_COLUMNS =
  "id, level, source, scope, message, error_name, error_code, digest, route, method, status_code, user_id, metadata, created_at";

export const DEFAULT_MANAGER_ERROR_LOG_LIMIT = 100;

export type ErrorLogRecord = {
  id: string;
  level: string;
  source: string;
  scope: string;
  message: string;
  error_name: string | null;
  error_code: string | null;
  stack: string | null;
  digest: string | null;
  route: string | null;
  method: string | null;
  status_code: number | null;
  user_id: string | null;
  metadata: Json | null;
  created_at: string;
};

export type ErrorLogListRecord = Omit<ErrorLogRecord, "stack">;

export type ListErrorLogsPageOptions = {
  limit?: number;
  cursor?: ErrorLogCursor | null;
};

export async function listErrorLogsPage(
  client: Supabase,
  options: ListErrorLogsPageOptions = {}
) {
  const limit = options.limit ?? DEFAULT_MANAGER_ERROR_LOG_LIMIT;

  let query = client
    .from("error_logs")
    .select(ERROR_LOG_LIST_COLUMNS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);

  const cursor = options.cursor;
  if (cursor?.created_at && cursor.id) {
    query = query.or(
      `created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.lt.${cursor.id})`
    );
  }

  return query;
}

export async function findErrorLogById(client: Supabase, id: string) {
  return client
    .from("error_logs")
    .select(ERROR_LOG_COLUMNS)
    .eq("id", id)
    .maybeSingle();
}

export async function deleteErrorLogsByIds(client: Supabase, ids: string[]) {
  return client.from("error_logs").delete().in("id", ids).select("id");
}

export type InsertErrorLogRecordInput =
  Database["public"]["Tables"]["error_logs"]["Insert"];

export async function insertErrorLog(
  client: Supabase,
  input: InsertErrorLogRecordInput
) {
  return client.from("error_logs").insert(input);
}

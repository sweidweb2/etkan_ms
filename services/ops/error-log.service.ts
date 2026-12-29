import "server-only";

import {
  isErrorLogLevel,
  isErrorLogSource,
} from "@/lib/constants/manager-error-log-display";
import { PERMISSIONS } from "@/lib/constants/permissions";
import * as authRepository from "@/repositories/auth.repository";
import * as errorLogRepository from "@/repositories/error-log.repository";
import {
  assertPermission,
  getUnauthorizedError,
} from "@/services/auth/authorization.service";
import {
  recordManagerAuditLog,
  type AuditActor,
} from "@/services/ops/audit-log.service";
import type {
  ErrorLogCursor,
  ErrorLogJsonValue,
  ManagerErrorLogRow,
} from "@/types/manager-error-log";
import type { Database, Json } from "@/types/supabase";
import type { SupabaseClient } from "@supabase/supabase-js";

type Supabase = SupabaseClient<Database>;

function toJsonObject(value: Json | null): ErrorLogJsonValue | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as ErrorLogJsonValue;
}

function mapErrorLogRecordToRow(
  record: errorLogRepository.ErrorLogListRecord & { stack?: string | null },
  emailByUserId?: Map<string, string>
): ManagerErrorLogRow {
  const email =
    record.user_id && emailByUserId
      ? (emailByUserId.get(record.user_id)?.trim() ?? null)
      : null;

  return {
    id: record.id,
    level: isErrorLogLevel(record.level) ? record.level : "error",
    source: isErrorLogSource(record.source) ? record.source : "server",
    scope: record.scope,
    message: record.message,
    error_name: record.error_name,
    error_code: record.error_code,
    stack: record.stack ?? null,
    digest: record.digest,
    route: record.route,
    method: record.method,
    status_code: record.status_code,
    user_id: record.user_id,
    user_label: email || null,
    metadata: toJsonObject(record.metadata),
    created_at: record.created_at,
  };
}

async function resolveEmailsByUserId(
  adminClient: Supabase,
  userIds: Array<string | null>
): Promise<Map<string, string>> {
  const uniqueIds = [...new Set(userIds.filter((id): id is string => !!id))];
  if (uniqueIds.length === 0) {
    return new Map();
  }

  const { data, error } = await authRepository.listAuthEmailsByIds(
    adminClient,
    uniqueIds
  );
  if (error || !data) {
    return new Map();
  }

  const emailByUserId = new Map<string, string>();
  for (const [userId, email] of data) {
    const trimmed = email.trim();
    if (trimmed) {
      emailByUserId.set(userId, trimmed);
    }
  }
  return emailByUserId;
}

export type ManagerErrorLogsPage = {
  logs: ManagerErrorLogRow[];
  nextCursor: ErrorLogCursor | null;
};

export async function listErrorLogsForManager(
  adminClient: Supabase,
  actorUserId: string | null,
  options?: { limit?: number; cursor?: ErrorLogCursor | null }
): Promise<ManagerErrorLogsPage> {
  await assertPermission(adminClient, actorUserId, PERMISSIONS.ERROR_LOGS_VIEW);

  const limit =
    options?.limit ?? errorLogRepository.DEFAULT_MANAGER_ERROR_LOG_LIMIT;

  const { data, error } = await errorLogRepository.listErrorLogsPage(
    adminClient,
    { limit, cursor: options?.cursor ?? null }
  );

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as errorLogRepository.ErrorLogListRecord[];
  const emailByUserId = await resolveEmailsByUserId(
    adminClient,
    rows.map((row) => row.user_id)
  );
  const last = rows.at(-1);

  return {
    logs: rows.map((row) => mapErrorLogRecordToRow(row, emailByUserId)),
    nextCursor:
      rows.length >= limit && last
        ? { created_at: last.created_at, id: last.id }
        : null,
  };
}

export async function getErrorLogByIdForManager(
  adminClient: Supabase,
  actorUserId: string | null,
  id: string
): Promise<ManagerErrorLogRow | null> {
  await assertPermission(adminClient, actorUserId, PERMISSIONS.ERROR_LOGS_VIEW);

  const trimmed = id.trim();
  if (!trimmed) {
    return null;
  }

  const { data, error } = await errorLogRepository.findErrorLogById(
    adminClient,
    trimmed
  );

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    return null;
  }

  const emailByUserId = await resolveEmailsByUserId(adminClient, [
    data.user_id,
  ]);
  return mapErrorLogRecordToRow(data, emailByUserId);
}

export type DeleteErrorLogsResult =
  | { success: true; message: string; deleted_ids: string[] }
  | { success: false; error: string };

export async function deleteErrorLogsForManager(
  adminClient: Supabase,
  actorUserId: string | null,
  actor: AuditActor,
  ids: string[]
): Promise<DeleteErrorLogsResult> {
  const unauthorized = await getUnauthorizedError(
    adminClient,
    actorUserId,
    PERMISSIONS.ERROR_LOGS_DELETE
  );
  if (unauthorized) {
    return { success: false, error: unauthorized };
  }

  if (ids.length === 0) {
    return { success: false, error: "Select at least one log to delete." };
  }

  const { data, error } = await errorLogRepository.deleteErrorLogsByIds(
    adminClient,
    ids
  );

  if (error) {
    return {
      success: false,
      error: "Unable to delete error logs. Please try again.",
    };
  }

  const deletedIds = (data ?? []).map((row) => row.id);
  if (deletedIds.length === 0) {
    return { success: false, error: "Selected error logs were not found." };
  }

  await recordManagerAuditLog(adminClient, actor, {
    action: "delete",
    severity: "warning",
    table_name: "error_logs",
    metadata: {
      note:
        deletedIds.length === 1
          ? "Deleted 1 error log."
          : `Deleted ${deletedIds.length} error logs.`,
      deleted_count: deletedIds.length,
    },
  });

  return {
    success: true,
    message:
      deletedIds.length === 1
        ? "Error log deleted."
        : `${deletedIds.length} error logs deleted.`,
    deleted_ids: deletedIds,
  };
}

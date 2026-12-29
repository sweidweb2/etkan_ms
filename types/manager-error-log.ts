import type {
  ErrorLogLevelValue,
  ErrorLogSourceValue,
} from "@/lib/constants/manager-error-log-display";
import type { FieldErrors } from "@/types/auth";

export type ErrorLogJsonValue = Record<string, unknown>;

/** Keyset cursor for paged manager error log lists. */
export type ErrorLogCursor = {
  created_at: string;
  id: string;
};

export interface ManagerErrorLogRow {
  id: string;
  level: ErrorLogLevelValue;
  source: ErrorLogSourceValue;
  scope: string;
  message: string;
  error_name: string | null;
  error_code: string | null;
  /** Null in list rows; loaded by id in the details dialog. */
  stack: string | null;
  digest: string | null;
  route: string | null;
  method: string | null;
  status_code: number | null;
  user_id: string | null;
  /** Resolved email when the row has a user id. */
  user_label: string | null;
  metadata: ErrorLogJsonValue | null;
  created_at: string;
}

export type DeleteErrorLogsActionState = {
  success?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: FieldErrors;
  deleted_ids?: string[];
};

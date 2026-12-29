"use server";

import { revalidatePath } from "next/cache";
import { runManagerAction } from "@/lib/actions/run-manager-action";
import { getSessionUser } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";
import { logOpsError } from "@/lib/ops/logger";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { parseDeleteErrorLogsFormData } from "@/lib/validators/manager/delete-error-logs";
import {
  deleteErrorLogsForManager,
  getErrorLogByIdForManager,
  listErrorLogsForManager,
  type ManagerErrorLogsPage,
} from "@/services/ops/error-log.service";
import type {
  DeleteErrorLogsActionState,
  ErrorLogCursor,
  ManagerErrorLogRow,
} from "@/types/manager-error-log";

export async function fetchErrorLogDetailsAction(
  id: string
): Promise<ManagerErrorLogRow | null> {
  const adminClient = createSupabaseAdminClient();
  const user = await getSessionUser();
  return getErrorLogByIdForManager(adminClient, user?.id ?? null, id);
}

export async function loadErrorLogsPageAction(input: {
  cursor?: ErrorLogCursor | null;
}): Promise<ManagerErrorLogsPage> {
  const adminClient = createSupabaseAdminClient();
  const user = await getSessionUser();
  if (!user?.id) {
    return { logs: [], nextCursor: null };
  }

  try {
    return await listErrorLogsForManager(adminClient, user.id, {
      cursor: input.cursor ?? null,
    });
  } catch (error) {
    logOpsError("manager/error-logs.loadPage", error, undefined, {
      userId: user.id,
    });
    return { logs: [], nextCursor: null };
  }
}

export async function deleteErrorLogsAction(
  _prevState: DeleteErrorLogsActionState,
  formData: FormData
): Promise<DeleteErrorLogsActionState> {
  return runManagerAction({
    permission: PERMISSIONS.ERROR_LOGS_DELETE,
    formData,
    parse: parseDeleteErrorLogsFormData,
    mutate: ({ adminClient, actor, data }) =>
      deleteErrorLogsForManager(adminClient, actor.userId, actor, data.ids),
    revalidate: () => {
      revalidatePath(ROUTES.MANAGER_ERROR_LOGS);
    },
    mapSuccess: (result) => ({
      success: true,
      message: result.message,
      deleted_ids: result.deleted_ids,
    }),
  });
}

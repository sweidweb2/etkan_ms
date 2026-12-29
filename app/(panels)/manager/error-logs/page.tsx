import { ManageErrorLogsPanel } from "@/components/manager/error-logs/manage-error-logs-panel";
import { getSessionUser } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { listErrorLogsForManager } from "@/services/ops/error-log.service";

export default async function ManagerErrorLogsPage() {
  const adminClient = createSupabaseAdminClient();
  const user = await getSessionUser();
  const logsPage = await listErrorLogsForManager(adminClient, user?.id ?? null);

  return (
    <ManageErrorLogsPanel
      initialLogs={logsPage.logs}
      initialNextCursor={logsPage.nextCursor}
    />
  );
}

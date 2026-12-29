"use client";

import { ErrorPage } from "@/components/errors/error-page";
import { useReportClientError } from "@/hooks/use-report-client-error";
import { ROUTES } from "@/lib/constants/routes";

export default function SupervisorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useReportClientError("supervisor/error", error);

  return (
    <ErrorPage
      title="Supervisor panel error"
      description="Something went wrong in the supervisor panel."
      reset={reset}
      homeHref={ROUTES.MANAGER_STUDENTS}
      homeLabel="Back to students"
    />
  );
}

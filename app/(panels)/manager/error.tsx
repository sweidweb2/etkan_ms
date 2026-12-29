"use client";

import { ErrorPage } from "@/components/errors/error-page";
import { useReportClientError } from "@/hooks/use-report-client-error";
import { ROUTES } from "@/lib/constants/routes";

export default function ManagerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useReportClientError("manager/error", error);

  return (
    <ErrorPage
      title="Manager panel error"
      description="Something went wrong in the manager panel."
      reset={reset}
      homeHref={ROUTES.MANAGER_STUDENTS}
      homeLabel="Back to students"
    />
  );
}

"use client";

import { ErrorPage } from "@/components/errors/error-page";
import { useReportClientError } from "@/hooks/use-report-client-error";
import { ROUTES } from "@/lib/constants/routes";

export default function CoManagerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useReportClientError("co-manager/error", error);

  return (
    <ErrorPage
      title="Co-manager panel error"
      description="Something went wrong in the co-manager panel."
      reset={reset}
      homeHref={ROUTES.MANAGER_WORKSHOPS}
      homeLabel="Back to workshops"
    />
  );
}

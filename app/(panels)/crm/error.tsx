"use client";

import { ErrorPage } from "@/components/errors/error-page";
import { useReportClientError } from "@/hooks/use-report-client-error";
import { ROUTES } from "@/lib/constants/routes";

export default function CrmError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useReportClientError("crm/error", error);

  return (
    <ErrorPage
      title="CRM panel error"
      description="Something went wrong in the CRM panel."
      reset={reset}
      homeHref={ROUTES.MANAGER_GUESTS}
      homeLabel="Back to guests"
    />
  );
}

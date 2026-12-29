"use client";

import { ErrorPage } from "@/components/errors/error-page";
import { useReportClientError } from "@/hooks/use-report-client-error";
import { ROUTES } from "@/lib/constants/routes";

export default function StudentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useReportClientError("student/error", error);

  return (
    <ErrorPage
      title="Student panel error"
      description="Something went wrong in the student panel."
      reset={reset}
      homeHref={ROUTES.STUDENT_ROOT}
      homeLabel="Back to home"
    />
  );
}

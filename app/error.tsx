"use client";

import { ErrorPage } from "@/components/errors/error-page";
import { useReportClientError } from "@/hooks/use-report-client-error";

type RootErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function RootError({ error, reset }: RootErrorProps) {
  useReportClientError("app/error", error);

  return (
    <ErrorPage
      title="Something went wrong"
      description={
        error.message ||
        "An unexpected error occurred. You can try again or return home."
      }
      reset={reset}
    />
  );
}

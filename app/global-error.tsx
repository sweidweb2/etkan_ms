"use client";

import { ErrorPage } from "@/components/errors/error-page";
import { useReportClientError } from "@/hooks/use-report-client-error";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useReportClientError("app/global-error", error);

  return (
    <html lang="en">
      <body>
        <ErrorPage
          title="Something went wrong"
          description={
            error.message ||
            "An unexpected error occurred. You can try again or return home."
          }
          reset={reset}
        />
      </body>
    </html>
  );
}

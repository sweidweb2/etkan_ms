"use client";

import { format } from "date-fns";
import { BugIcon } from "lucide-react";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { fetchErrorLogDetailsAction } from "@/app/manager/error-logs/actions";
import {
  ErrorLogLevelBadge,
  ErrorLogSourceBadge,
} from "@/components/manager/error-logs/error-log-badges";
import { InlineSpinner } from "@/components/loaders/inline-spinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ManagerErrorLogRow } from "@/types/manager-error-log";

type ErrorLogDetailsDialogProps = {
  log: ManagerErrorLogRow | null;
  onOpenChange: (open: boolean) => void;
};

function formatJsonBlock(value: ManagerErrorLogRow["metadata"]) {
  if (!value || Object.keys(value).length === 0) {
    return "—";
  }
  return JSON.stringify(value, null, 2);
}

function DetailField({
  label,
  children,
  wide,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "flex flex-col gap-1 sm:col-span-2" : "flex flex-col gap-1"}>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="break-all text-sm text-foreground">{children}</dd>
    </div>
  );
}

export function ErrorLogDetailsDialog({
  log,
  onOpenChange,
}: ErrorLogDetailsDialogProps) {
  const logId = log?.id ?? null;
  const [detail, setDetail] = useState<{
    id: string;
    row: ManagerErrorLogRow;
  } | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loadError, setLoadError] = useState<{
    id: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!logId) {
      return;
    }

    let cancelled = false;
    startTransition(async () => {
      try {
        const full = await fetchErrorLogDetailsAction(logId);
        if (!cancelled && full) {
          setDetail({ id: logId, row: full });
        }
      } catch {
        if (!cancelled) {
          setLoadError({ id: logId, message: "Unable to load stack trace." });
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [logId]);

  const display = detail?.id === logId ? detail.row : log;
  const errorMessage = loadError?.id === logId ? loadError.message : null;

  return (
    <Dialog
      open={log !== null}
      onOpenChange={(open) => {
        if (!open) {
          onOpenChange(false);
        }
      }}
    >
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BugIcon className="size-4 text-muted-foreground" />
            Error details
          </DialogTitle>
          <DialogDescription>
            Full failure record including stack trace and context.
          </DialogDescription>
        </DialogHeader>

        {display ? (
          <div className="max-h-[min(70vh,36rem)] space-y-4 overflow-y-auto pr-1">
            <div className="rounded-lg border border-rose-500/20 bg-rose-500/5 p-3 text-sm font-medium break-words text-foreground">
              {display.message}
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailField label="Level">
                <ErrorLogLevelBadge level={display.level} />
              </DetailField>
              <DetailField label="Source">
                <ErrorLogSourceBadge source={display.source} />
              </DetailField>
              <DetailField label="Scope" wide>
                <span className="font-mono text-xs">{display.scope}</span>
              </DetailField>
              <DetailField label="Route">
                {display.method ? `${display.method} ` : ""}
                {display.route ?? "—"}
              </DetailField>
              <DetailField label="HTTP status">
                {display.status_code ?? "—"}
              </DetailField>
              <DetailField label="Error name">
                {display.error_name ?? "—"}
              </DetailField>
              <DetailField label="Error code">
                {display.error_code ?? "—"}
              </DetailField>
              <DetailField label="User">
                {display.user_label ?? display.user_id ?? "—"}
              </DetailField>
              <DetailField label="Digest">{display.digest ?? "—"}</DetailField>
              <DetailField label="Created at" wide>
                {format(new Date(display.created_at), "PPpp")}
              </DetailField>
              <DetailField label="Log ID" wide>
                {display.id}
              </DetailField>
            </dl>

            {isPending ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <InlineSpinner />
                Loading stack trace…
              </div>
            ) : null}
            {errorMessage ? (
              <p className="text-sm text-destructive">{errorMessage}</p>
            ) : null}

            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Stack trace
              </p>
              <pre className="max-h-72 overflow-auto rounded-lg border bg-muted/30 p-3 text-xs whitespace-pre text-foreground">
                {display.stack ?? "—"}
              </pre>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Metadata
              </p>
              <pre className="overflow-x-auto rounded-lg border bg-muted/30 p-3 text-xs text-foreground">
                {formatJsonBlock(display.metadata)}
              </pre>
            </div>
          </div>
        ) : null}

        <DialogFooter className="sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  BugIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MessageSquareTextIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react";
import { loadErrorLogsPageAction } from "@/app/manager/error-logs/actions";
import { usePermissions } from "@/components/auth/permissions-provider";
import { DeleteErrorLogsDialog } from "@/components/manager/error-logs/delete-error-logs-dialog";
import {
  ErrorLogLevelBadge,
  ErrorLogSourceBadge,
} from "@/components/manager/error-logs/error-log-badges";
import { ErrorLogDetailsDialog } from "@/components/manager/error-logs/error-log-details-dialog";
import { UserStatCard } from "@/components/manager/users/user-stat-card";
import { PanelPageHeader } from "@/components/panels/panel-page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { hasPermissionInSet } from "@/lib/auth/permission-checks";
import {
  ERROR_LOG_LEVEL_LABELS,
  ERROR_LOG_LEVEL_VALUES,
  ERROR_LOG_SOURCE_LABELS,
  ERROR_LOG_SOURCE_VALUES,
} from "@/lib/constants/manager-error-log-display";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { cn } from "@/lib/utils";
import { truncateText } from "@/lib/utils/truncate-text";
import { MAX_ERROR_LOGS_PER_DELETE } from "@/lib/validators/manager/delete-error-logs";
import type {
  ErrorLogCursor,
  ManagerErrorLogRow,
} from "@/types/manager-error-log";

const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;
const FILTER_ALL = "all";
const TIME_FILTER_24H = "24h";
const TIME_FILTER_7D = "7d";
const TIME_FILTER_30D = "30d";
const TIME_FILTER_LABELS: Record<string, string> = {
  [FILTER_ALL]: "Time",
  [TIME_FILTER_24H]: "Last 24 hours",
  [TIME_FILTER_7D]: "Last 7 days",
  [TIME_FILTER_30D]: "Last 30 days",
};
const HOUR_MS = 60 * 60 * 1000;
const TIME_WINDOW_MS: Record<string, number> = {
  [TIME_FILTER_24H]: 24 * HOUR_MS,
  [TIME_FILTER_7D]: 7 * 24 * HOUR_MS,
  [TIME_FILTER_30D]: 30 * 24 * HOUR_MS,
};

const COLUMN_LIMITS = {
  scope: 32,
  message: 80,
  route: 32,
} as const;

type ManageErrorLogsPanelProps = {
  initialLogs: ManagerErrorLogRow[];
  initialNextCursor: ErrorLogCursor | null;
};

function TruncatedCell({
  value,
  maxLength,
  className,
}: {
  value: string;
  maxLength: number;
  className?: string;
}) {
  const { display, isTruncated } = truncateText(value, maxLength);

  if (!isTruncated) {
    return <span className={cn("block truncate", className)}>{display}</span>;
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className={cn("block cursor-default truncate", className)}
            tabIndex={0}
          />
        }
      >
        {display}
      </TooltipTrigger>
      <TooltipContent className="max-w-md break-words">{value}</TooltipContent>
    </Tooltip>
  );
}

function getPageNumbers(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, totalPages, currentPage]);
  for (let offset = -1; offset <= 1; offset += 1) {
    const page = currentPage + offset;
    if (page > 1 && page < totalPages) {
      pages.add(page);
    }
  }

  const sortedPages = [...pages].sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];
  sortedPages.forEach((page, index) => {
    const previousPage = sortedPages[index - 1];
    if (previousPage !== undefined && page - previousPage > 1) {
      result.push("ellipsis");
    }
    result.push(page);
  });
  return result;
}

function formatRoute(log: ManagerErrorLogRow): string {
  if (!log.route) {
    return "—";
  }
  return log.method ? `${log.method} ${log.route}` : log.route;
}

function matchesSearch(log: ManagerErrorLogRow, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return true;
  }
  return [
    log.message,
    log.scope,
    log.route ?? "",
    log.error_code ?? "",
    log.error_name ?? "",
    log.digest ?? "",
    log.user_label ?? "",
  ]
    .join(" ")
    .toLowerCase()
    .includes(normalized);
}

export function ManageErrorLogsPanel({
  initialLogs,
  initialNextCursor,
}: ManageErrorLogsPanelProps) {
  const [logs, setLogs] = useState(initialLogs);
  const [nextCursor, setNextCursor] = useState<ErrorLogCursor | null>(
    initialNextCursor
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState(FILTER_ALL);
  const [sourceFilter, setSourceFilter] = useState(FILTER_ALL);
  const [timeFilter, setTimeFilter] = useState(FILTER_ALL);
  const [pageSize, setPageSize] =
    useState<(typeof PAGE_SIZE_OPTIONS)[number]>(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [detailsLog, setDetailsLog] = useState<ManagerErrorLogRow | null>(
    null
  );
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [nowMs] = useState(() => Date.now());

  const permissions = usePermissions();
  const canDeleteLogs = hasPermissionInSet(
    permissions,
    PERMISSIONS.ERROR_LOGS_DELETE
  );

  const stats = useMemo(
    () => ({
      total: logs.length,
      errors: logs.filter((log) => log.level === "error").length,
      warnings: logs.filter((log) => log.level === "warning").length,
      last24Hours: logs.filter(
        (log) => nowMs - new Date(log.created_at).getTime() <= 24 * HOUR_MS
      ).length,
    }),
    [logs, nowMs]
  );

  const filteredLogs = useMemo(() => {
    const windowMs = TIME_WINDOW_MS[timeFilter];
    return logs.filter((log) => {
      if (levelFilter !== FILTER_ALL && log.level !== levelFilter) {
        return false;
      }
      if (sourceFilter !== FILTER_ALL && log.source !== sourceFilter) {
        return false;
      }
      if (
        windowMs !== undefined &&
        nowMs - new Date(log.created_at).getTime() > windowMs
      ) {
        return false;
      }
      return matchesSearch(log, searchQuery);
    });
  }, [levelFilter, logs, nowMs, searchQuery, sourceFilter, timeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedLogs = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return filteredLogs.slice(startIndex, startIndex + pageSize);
  }, [filteredLogs, pageSize, safeCurrentPage]);

  const pageNumbers = getPageNumbers(safeCurrentPage, totalPages);
  const rangeStart =
    filteredLogs.length === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;
  const rangeEnd = Math.min(safeCurrentPage * pageSize, filteredLogs.length);

  const pageLogIds = paginatedLogs.map((log) => log.id);
  const selectedOnPageCount = pageLogIds.filter((id) =>
    selectedIds.has(id)
  ).length;
  const isPageFullySelected =
    pageLogIds.length > 0 && selectedOnPageCount === pageLogIds.length;
  const isPagePartiallySelected =
    selectedOnPageCount > 0 && !isPageFullySelected;

  const selectAllIds = useMemo(
    () => filteredLogs.slice(0, MAX_ERROR_LOGS_PER_DELETE).map((log) => log.id),
    [filteredLogs]
  );
  const isAllSelectableSelected =
    selectAllIds.length > 0 && selectAllIds.every((id) => selectedIds.has(id));
  const selectAllLabel =
    filteredLogs.length > MAX_ERROR_LOGS_PER_DELETE
      ? `Select first ${MAX_ERROR_LOGS_PER_DELETE} logs`
      : nextCursor
        ? `Select all ${filteredLogs.length} loaded logs`
        : `Select all ${filteredLogs.length} logs`;

  const resetToFirstPage = () => {
    setCurrentPage(1);
    setSelectedIds(new Set());
  };

  const handleTogglePageSelection = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      pageLogIds.forEach((id) => {
        if (checked) {
          next.add(id);
        } else {
          next.delete(id);
        }
      });
      return next;
    });
  };

  const handleToggleRowSelection = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleOpenDeleteDialog = () => {
    if (selectedIds.size === 0) {
      return;
    }
    setPendingDeleteIds([...selectedIds]);
    setIsDeleteDialogOpen(true);
  };

  const handleLogsDeleted = (deletedIds: string[]) => {
    const deleted = new Set(deletedIds);
    setLogs((prev) => prev.filter((log) => !deleted.has(log.id)));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      deletedIds.forEach((id) => next.delete(id));
      return next;
    });
    setDetailsLog((current) =>
      current && deleted.has(current.id) ? null : current
    );
  };

  const handleFilterChange =
    (setter: (value: string) => void) => (value: string | null) => {
      setter(value ?? FILTER_ALL);
      resetToFirstPage();
    };

  const handleClearFilters = () => {
    setSearchQuery("");
    setLevelFilter(FILTER_ALL);
    setSourceFilter(FILTER_ALL);
    setTimeFilter(FILTER_ALL);
    resetToFirstPage();
  };

  async function handleLoadMore() {
    if (!nextCursor || isLoadingMore) {
      return;
    }
    setIsLoadingMore(true);
    try {
      const page = await loadErrorLogsPageAction({ cursor: nextCursor });
      setLogs((prev) => [...prev, ...page.logs]);
      setNextCursor(page.nextCursor);
    } finally {
      setIsLoadingMore(false);
    }
  }

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    levelFilter !== FILTER_ALL ||
    sourceFilter !== FILTER_ALL ||
    timeFilter !== FILTER_ALL;

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-6">
        <PanelPageHeader title="Error logs" />

        <div className="grid gap-4 @lg/panel:grid-cols-2 @4xl/panel:grid-cols-4">
          <UserStatCard
            label="Loaded logs"
            value={stats.total}
            accentClassName="border-l-sky-500"
          />
          <UserStatCard
            label="Errors"
            value={stats.errors}
            accentClassName="border-l-rose-500"
          />
          <UserStatCard
            label="Warnings"
            value={stats.warnings}
            accentClassName="border-l-amber-500"
          />
          <UserStatCard
            label="Last 24 hours"
            value={stats.last24Hours}
            accentClassName="border-l-violet-500"
          />
        </div>

        <ErrorLogDetailsDialog
          log={detailsLog}
          onOpenChange={(open) => {
            if (!open) {
              setDetailsLog(null);
            }
          }}
        />

        {canDeleteLogs ? (
          <DeleteErrorLogsDialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
            logIds={pendingDeleteIds}
            onDeleted={handleLogsDeleted}
          />
        ) : null}

        <div className="flex flex-col gap-3 @lg/panel:flex-row @lg/panel:flex-wrap @lg/panel:items-center">
          <div className="relative w-full @lg/panel:w-56 sm:shrink-0">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                resetToFirstPage();
              }}
              placeholder="Search message, scope, route…"
              className="pl-8"
              aria-label="Search error logs"
            />
          </div>
          <Select
            value={levelFilter}
            onValueChange={handleFilterChange(setLevelFilter)}
          >
            <SelectTrigger
              className="w-full @lg/panel:w-32"
              aria-label="Filter by level"
            >
              <SelectValue placeholder="Level">
                {(value) =>
                  !value || value === FILTER_ALL
                    ? "Level"
                    : (ERROR_LOG_LEVEL_LABELS[
                        value as keyof typeof ERROR_LOG_LEVEL_LABELS
                      ] ?? String(value))
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value={FILTER_ALL}>Level</SelectItem>
              {ERROR_LOG_LEVEL_VALUES.map((level) => (
                <SelectItem key={level} value={level}>
                  {ERROR_LOG_LEVEL_LABELS[level]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={sourceFilter}
            onValueChange={handleFilterChange(setSourceFilter)}
          >
            <SelectTrigger
              className="w-full @lg/panel:w-36"
              aria-label="Filter by source"
            >
              <SelectValue placeholder="Source">
                {(value) =>
                  !value || value === FILTER_ALL
                    ? "Source"
                    : (ERROR_LOG_SOURCE_LABELS[
                        value as keyof typeof ERROR_LOG_SOURCE_LABELS
                      ] ?? String(value))
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value={FILTER_ALL}>Source</SelectItem>
              {ERROR_LOG_SOURCE_VALUES.map((source) => (
                <SelectItem key={source} value={source}>
                  {ERROR_LOG_SOURCE_LABELS[source]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={timeFilter}
            onValueChange={handleFilterChange(setTimeFilter)}
          >
            <SelectTrigger
              className="w-full @lg/panel:w-36"
              aria-label="Filter by time window"
            >
              <SelectValue placeholder="Time">
                {(value) =>
                  TIME_FILTER_LABELS[String(value ?? FILTER_ALL)] ?? "Time"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value={FILTER_ALL}>Time</SelectItem>
              <SelectItem value={TIME_FILTER_24H}>Last 24 hours</SelectItem>
              <SelectItem value={TIME_FILTER_7D}>Last 7 days</SelectItem>
              <SelectItem value={TIME_FILTER_30D}>Last 30 days</SelectItem>
            </SelectContent>
          </Select>
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearFilters}
            >
              Clear filters
            </Button>
          ) : null}
        </div>

        <Card className="py-0">
          <CardContent className="px-0 pb-0">
            {canDeleteLogs && selectedIds.size > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">
                    {selectedIds.size === 1
                      ? "1 log selected"
                      : `${selectedIds.size} logs selected`}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedIds(new Set())}
                  >
                    Clear selection
                  </Button>
                  {!isAllSelectableSelected ? (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="px-0"
                      onClick={() => setSelectedIds(new Set(selectAllIds))}
                    >
                      {selectAllLabel}
                    </Button>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleOpenDeleteDialog}
                >
                  <Trash2Icon />
                  {selectedIds.size === 1
                    ? "Delete log"
                    : `Delete ${selectedIds.size} logs`}
                </Button>
              </div>
            ) : null}

            {paginatedLogs.length === 0 ? (
              <EmptyState
                size="sm"
                className="m-4"
                icon={logs.length === 0 ? BugIcon : SearchIcon}
                title={
                  logs.length === 0
                    ? "No errors recorded"
                    : "No error logs match your filters"
                }
                description={
                  logs.length === 0
                    ? "Failures across the app will appear here as they happen."
                    : "Try adjusting search or filters."
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-sm">
                  <thead>
                    <tr className="border-b bg-muted/40 text-left">
                      {canDeleteLogs ? (
                        <th className="w-10 py-3 pr-0 pl-4">
                          <Checkbox
                            checked={isPageFullySelected}
                            indeterminate={isPagePartiallySelected}
                            onCheckedChange={handleTogglePageSelection}
                            aria-label="Select all error logs on this page"
                            className="align-middle"
                          />
                        </th>
                      ) : null}
                      <th className="w-12 px-4 py-3 font-medium">#</th>
                      <th className="px-4 py-3 font-medium">When</th>
                      <th className="px-4 py-3 font-medium">Level</th>
                      <th className="px-4 py-3 font-medium">Scope</th>
                      <th className="px-4 py-3 font-medium">Message</th>
                      <th className="px-4 py-3 font-medium">Route</th>
                      <th className="px-4 py-3 text-center font-medium">
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedLogs.map((log, index) => {
                      const isSelected = selectedIds.has(log.id);
                      return (
                        <tr
                          key={log.id}
                          aria-selected={canDeleteLogs ? isSelected : undefined}
                          className={cn(
                            "border-b last:border-b-0 hover:bg-muted/30",
                            isSelected && "bg-muted/40"
                          )}
                        >
                          {canDeleteLogs ? (
                            <td className="w-10 py-3 pr-0 pl-4">
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={(checked) =>
                                  handleToggleRowSelection(log.id, checked)
                                }
                                aria-label={`Select error log from ${format(
                                  new Date(log.created_at),
                                  "MMM d, yyyy h:mm a"
                                )}`}
                                className="align-middle"
                              />
                            </td>
                          ) : null}
                          <td className="px-4 py-3 text-muted-foreground tabular-nums">
                            {rangeStart + index}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                            {format(
                              new Date(log.created_at),
                              "MMM d, yyyy h:mm:ss a"
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <ErrorLogLevelBadge level={log.level} />
                              <ErrorLogSourceBadge source={log.source} />
                            </div>
                          </td>
                          <td className="max-w-[10rem] px-4 py-3 font-mono text-xs">
                            <TruncatedCell
                              value={log.scope}
                              maxLength={COLUMN_LIMITS.scope}
                            />
                          </td>
                          <td className="max-w-[18rem] px-4 py-3">
                            <TruncatedCell
                              value={log.message}
                              maxLength={COLUMN_LIMITS.message}
                            />
                          </td>
                          <td className="max-w-[10rem] px-4 py-3 text-muted-foreground">
                            <TruncatedCell
                              value={formatRoute(log)}
                              maxLength={COLUMN_LIMITS.route}
                            />
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              aria-label="View error details"
                              onClick={() => setDetailsLog(log)}
                              className="text-primary hover:bg-primary/10 hover:text-primary"
                            >
                              <MessageSquareTextIcon className="size-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-col gap-3 border-t px-4 pt-2 pb-3 @lg/panel:flex-row @lg/panel:items-center @lg/panel:justify-between">
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>
                  Showing {rangeStart}–{rangeEnd} of {filteredLogs.length}
                </span>
                <span aria-hidden="true">·</span>
                <div className="flex items-center gap-2">
                  <span>Rows</span>
                  <Select
                    value={String(pageSize)}
                    onValueChange={(value) => {
                      if (!value) {
                        return;
                      }
                      setPageSize(
                        Number(value) as (typeof PAGE_SIZE_OPTIONS)[number]
                      );
                      resetToFirstPage();
                    }}
                  >
                    <SelectTrigger
                      size="sm"
                      className="w-16"
                      aria-label="Rows per page"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start">
                      {PAGE_SIZE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={String(option)}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled={safeCurrentPage <= 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeftIcon />
                </Button>
                {pageNumbers.map((page, index) =>
                  page === "ellipsis" ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-1 text-sm text-muted-foreground"
                    >
                      …
                    </span>
                  ) : (
                    <Button
                      key={page}
                      type="button"
                      variant={page === safeCurrentPage ? "default" : "outline"}
                      size="icon-sm"
                      className="min-w-7"
                      onClick={() => setCurrentPage(page)}
                      aria-label={`Page ${page}`}
                      aria-current={
                        page === safeCurrentPage ? "page" : undefined
                      }
                    >
                      {page}
                    </Button>
                  )
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled={safeCurrentPage >= totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                  aria-label="Next page"
                >
                  <ChevronRightIcon />
                </Button>
              </div>
              {nextCursor ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isLoadingMore}
                  onClick={() => void handleLoadMore()}
                >
                  {isLoadingMore ? "Loading…" : "Load older logs"}
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}

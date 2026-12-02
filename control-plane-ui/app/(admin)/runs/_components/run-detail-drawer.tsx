"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { DefinitionList } from "@/components/shared/definition-list";
import { StatusBadge, ConnectionTypeBadge } from "@/components/shared/status-badge";
import { JsonViewer } from "@/components/shared/json-viewer";
import { formatDateTime } from "@/lib/utils";
import { getRun } from "@/lib/actions/runs";
import { AlertCircle } from "lucide-react";

type RunDetail = Awaited<ReturnType<typeof getRun>>;

interface RunDetailDrawerProps {
  runId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RunDetailDrawer({
  runId,
  open,
  onOpenChange,
}: RunDetailDrawerProps) {
  const [run, setRun] = useState<RunDetail>(null);
  const [loadedRunId, setLoadedRunId] = useState<number | null>(null);

  useEffect(() => {
    if (runId && open) {
      getRun(runId)
        .then((data) => {
          setRun(data);
          setLoadedRunId(runId);
        });
    }
  }, [runId, open]);

  const isLoaded = Boolean(runId && loadedRunId === runId);
  const activeRun = isLoaded ? run : null;
  const loading = Boolean(runId && open && !isLoaded);

  if (!activeRun && !loading) {
    return null;
  }

  const definitionItems = activeRun
    ? [
        { term: "Run ID", description: activeRun.id.toString() },
        {
          term: "Tool",
          description: (
            <Link
              href={`/tools/${activeRun.tool.nano_id}`}
              className="font-medium text-primary hover:underline"
            >
              {activeRun.tool.displayName}
            </Link>
          ),
        },
        {
          term: "Tool Version",
          description: (
            <code className="code-token">
              v{activeRun.toolDefinitionVersion}
            </code>
          ),
        },
        {
          term: "Status",
          description: (
            <StatusBadge
              status={
                activeRun.status as "started" | "succeeded" | "failed" | "blocked"
              }
              showIcon
            />
          ),
        },
        {
          term: "Latency",
          description: activeRun.latencyMs ? `${activeRun.latencyMs}ms` : "—",
        },
        { term: "Started At", description: formatDateTime(activeRun.startedAt) },
        {
          term: "Finished At",
          description: activeRun.finishedAt
            ? formatDateTime(activeRun.finishedAt)
            : "—",
        },
        {
          term: "User",
          description: activeRun.users ? (
            <Link
              href={`/users/${activeRun.users.nano_id}`}
              className="text-primary hover:underline"
            >
              {activeRun.users.email}
            </Link>
          ) : (
            "—"
          ),
        },
        {
          term: "Session ID",
          description: activeRun.sessionId?.toString() || "—",
        },
        {
          term: "Binding",
          description: activeRun.binding ? (
            <div className="flex items-center gap-2">
              <Link
                href={`/bindings/${activeRun.binding.nano_id}`}
                className="text-primary hover:underline"
              >
                View Binding
              </Link>
              {activeRun.binding.connection && (
                <ConnectionTypeBadge
                  type={
                    activeRun.binding.connection.connectionType as
                      | "http"
                      | "mcp"
                      | "sql"
                  }
                />
              )}
            </div>
          ) : (
            "—"
          ),
        },
        {
          term: "Trace ID",
          description: activeRun.traceId ? (
            <code className="code-token">
              {activeRun.traceId}
            </code>
          ) : (
            "—"
          ),
        },
        {
          term: "Correlation ID",
          description: activeRun.correlationId ? (
            <code className="code-token">
              {activeRun.correlationId}
            </code>
          ) : (
            "—"
          ),
        },
      ]
    : [];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            Run Details
            {activeRun && (
              <Badge variant="outline" className="font-mono">
                #{activeRun.id}
              </Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-sm text-muted-foreground">Loading...</div>
          </div>
        ) : activeRun ? (
          <div className="space-y-6 py-6">
            <DefinitionList items={definitionItems} />

            <Separator />

            <div className="space-y-4">
              <h3 className="text-sm font-medium">Request Payload</h3>
              <JsonViewer data={activeRun.requestPayload} maxHeight="200px" />
            </div>

            {activeRun.responsePayload && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Response Payload</h3>
                <JsonViewer data={activeRun.responsePayload} maxHeight="200px" />
              </div>
            )}

            {activeRun.status === "failed" &&
              (activeRun.errorCode || activeRun.errorMessage) && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>
                  {activeRun.errorCode || "Error"}
                </AlertTitle>
                <AlertDescription>
                  {activeRun.errorMessage || "An unknown error occurred"}
                </AlertDescription>
              </Alert>
            )}
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

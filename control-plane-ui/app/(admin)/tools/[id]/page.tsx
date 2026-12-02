import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getToolWithBindings, getToolRuns } from "@/lib/actions/tools";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EditToolSheet } from "./_components/edit-tool-sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DefinitionList } from "@/components/shared/definition-list";
import { StatusBadge, EffectBadge, ConnectionTypeBadge } from "@/components/shared/status-badge";
import { SchemaPanel } from "./_components/schema-panel";
import { InputSchemaEditor } from "./_components/input-schema-editor";
import { formatDateTime, formatRelativeDate } from "@/lib/utils";

interface ToolDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ToolDetailPage({ params }: ToolDetailPageProps) {
  const { id } = await params;

  const [tool, runs] = await Promise.all([
    getToolWithBindings(id),
    getToolRuns(id),
  ]);

  if (!tool) {
    notFound();
  }

  const definitionItems: { term: string; description: ReactNode }[] = [
    { term: "ID", description: tool.id.toString() },
    {
      term: "Nano ID",
      description: (
        <code className="code-token">
          {tool.nano_id}
        </code>
      ),
    },
    {
      term: "Name",
      description: (
        <code className="code-token">
          {tool.name}
        </code>
      ),
    },
    { term: "Display Name", description: tool.displayName },
    { term: "Description", description: tool.description },
    {
      term: "Categories",
      description:
        tool.categories.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {tool.categories.map((cat) => (
              <Badge key={cat} variant="secondary" className="text-xs">
                {cat}
              </Badge>
            ))}
          </div>
        ) : (
          "—"
        ),
    },
    {
      term: "Effect",
      description: <EffectBadge effect={tool.effect as "read" | "write" | null} />,
    },
    {
      term: "Status",
      description: tool.isDeleted ? (
        <StatusBadge status="deleted" />
      ) : (
        <StatusBadge status={tool.isActive} />
      ),
    },
    {
      term: "Version",
      description: (
        <code className="code-token">
          v{tool.version}
        </code>
      ),
    },
    { term: "Created By", description: tool.createdBy?.fullName || "—" },
    { term: "Created", description: formatDateTime(tool.createdAt) },
    { term: "Updated", description: formatDateTime(tool.updatedAt) },
  ];

  const activeBinding = tool.bindings.find((b) => b.isActive);

  return (
    <PageContainer>
      <PageHeader
        title={tool.displayName}
        breadcrumbs={[
          { label: "Tools", href: "/tools" },
          { label: tool.displayName },
        ]}
        actions={<EditToolSheet tool={tool} />}
      />

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="bindings">
            Bindings ({tool.bindings.length})
          </TabsTrigger>
          <TabsTrigger value="runs">Runs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <DefinitionList items={definitionItems} />
                </CardContent>
              </Card>

              <InputSchemaEditor
                toolNanoId={tool.nano_id}
                inputSchema={tool.inputSchema}
              />

              <SchemaPanel
                toolNanoId={tool.nano_id}
                upstreamSchema={tool.upstreamSchema}
                outputSchema={tool.outputSchema}
                mappingSchema={tool.mappingSchema}
              />
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Active Binding</CardTitle>
                </CardHeader>
                <CardContent>
                  {activeBinding ? (
                    <div className="space-y-2">
                      <Link
                        href={`/bindings/${activeBinding.nano_id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {activeBinding.connection.name}
                      </Link>
                      <div className="flex items-center gap-2">
                        <ConnectionTypeBadge
                          type={activeBinding.connection.connectionType as "http" | "mcp" | "sql"}
                        />
                        <StatusBadge status={activeBinding.isActive} />
                      </div>
                      {activeBinding.httpMethod && (
                        <code className="block text-sm text-muted-foreground">
                          {activeBinding.httpMethod} {activeBinding.pathTemplate}
                        </code>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No active binding
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="bindings">
          <Card>
            <CardHeader>
              <CardTitle>Bindings</CardTitle>
            </CardHeader>
            <CardContent>
              {tool.bindings.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No bindings for this tool
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Connection</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Method/Target</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Version</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tool.bindings.map((binding) => (
                      <TableRow key={binding.id}>
                        <TableCell>
                          <Link
                            href={`/bindings/${binding.nano_id}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {binding.connection.name}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <ConnectionTypeBadge
                            type={binding.connection.connectionType as "http" | "mcp" | "sql"}
                          />
                        </TableCell>
                        <TableCell>
                          <code className="text-sm">
                            {binding.httpMethod
                              ? `${binding.httpMethod} ${binding.pathTemplate}`
                              : binding.mcpToolName
                              ? `mcp: ${binding.mcpToolName}`
                              : binding.sqlQuery
                              ? `sql: ${binding.sqlQuery.substring(0, 30)}...`
                              : "—"}
                          </code>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={binding.isActive} />
                        </TableCell>
                        <TableCell>
                          <code className="text-sm">v{binding.version}</code>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="runs">
          <Card>
            <CardHeader>
              <CardTitle>Recent Runs</CardTitle>
            </CardHeader>
            <CardContent>
              {runs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No runs for this tool
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Started</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Latency</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Version</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {runs.map((run) => (
                      <TableRow key={run.id}>
                        <TableCell className="text-muted-foreground">
                          {formatRelativeDate(run.startedAt)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={run.status as "started" | "succeeded" | "failed" | "blocked"}
                            showIcon
                          />
                        </TableCell>
                        <TableCell>
                          {run.latencyMs ? (
                            <span
                              className={
                                run.latencyMs > 2000
                                  ? "text-red-500"
                                  : run.latencyMs > 500
                                  ? "text-amber-500"
                                  : "text-muted-foreground"
                              }
                            >
                              {run.latencyMs}ms
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell>{run.users?.email || "—"}</TableCell>
                        <TableCell>
                          <code className="text-sm">v{run.toolDefinitionVersion}</code>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}

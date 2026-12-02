import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import Link from "next/link";
import { getBinding } from "@/lib/actions/bindings";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DefinitionList } from "@/components/shared/definition-list";
import { StatusBadge, ConnectionTypeBadge } from "@/components/shared/status-badge";
import { JsonViewer } from "@/components/shared/json-viewer";
import { formatDateTime } from "@/lib/utils";
import { TestTube } from "lucide-react";

interface BindingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function BindingDetailPage({
  params,
}: BindingDetailPageProps) {
  const { id } = await params;

  const binding = await getBinding(id);

  if (!binding) {
    notFound();
  }

  const definitionItems: { term: string; description: ReactNode }[] = [
    { term: "ID", description: binding.id.toString() },
    {
      term: "Nano ID",
      description: (
        <code className="code-token">
          {binding.nano_id}
        </code>
      ),
    },
    {
      term: "Tool",
      description: (
        <Link
          href={`/tools/${binding.tool.nano_id}`}
          className="font-medium text-primary hover:underline"
        >
          {binding.tool.displayName}
        </Link>
      ),
    },
    {
      term: "Connection",
      description: (
        <div className="flex items-center gap-2">
          <Link
            href={`/connections/${binding.connection.nano_id}`}
            className="font-medium text-primary hover:underline"
          >
            {binding.connection.name}
          </Link>
          <ConnectionTypeBadge
            type={binding.connection.connectionType as "http" | "mcp" | "sql"}
          />
        </div>
      ),
    },
    {
      term: "Status",
      description: <StatusBadge status={binding.isActive} />,
    },
    {
      term: "Version",
      description: (
        <code className="code-token">
          v{binding.version}
        </code>
      ),
    },
    { term: "Created By", description: binding.createdBy?.fullName || "—" },
    { term: "Created", description: formatDateTime(binding.createdAt) },
    { term: "Updated", description: formatDateTime(binding.updatedAt) },
  ];

  // Add connection-type specific fields
  if (binding.connection.connectionType === "http") {
    definitionItems.push(
      {
        term: "HTTP Method",
        description: binding.httpMethod || "—",
      },
      {
        term: "Path Template",
        description: binding.pathTemplate ? (
          <code className="code-token">
            {binding.pathTemplate}
          </code>
        ) : (
          "—"
        ),
      },
      {
        term: "Timeout",
        description: binding.timeoutMs ? `${binding.timeoutMs}ms` : "Default",
      }
    );
  }

  if (binding.connection.connectionType === "mcp") {
    definitionItems.push({
      term: "MCP Tool Name",
      description: binding.mcpToolName ? (
        <code className="code-token">
          {binding.mcpToolName}
        </code>
      ) : (
        "—"
      ),
    });
  }

  if (binding.connection.connectionType === "sql" && binding.sqlQuery) {
    definitionItems.push({
      term: "SQL Query",
      description: (
        <pre className="rounded bg-muted px-2 py-1 font-mono text-sm whitespace-pre-wrap">
          {binding.sqlQuery}
        </pre>
      ),
    });
  }

  return (
    <PageContainer>
      <PageHeader
        title={`${binding.tool.name} → ${binding.connection.name}`}
        breadcrumbs={[
          { label: "Bindings", href: "/bindings" },
          { label: binding.tool.name },
        ]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href={`/test-tool?binding=${binding.nano_id}`}>
                <TestTube className="mr-2 h-4 w-4" />
                Test This Binding
              </Link>
            </Button>
            <Button variant="outline" disabled>
              Edit
            </Button>
          </div>
        }
      />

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
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Tool Input Schema</CardTitle>
            </CardHeader>
            <CardContent>
              <JsonViewer data={binding.tool.inputSchema} maxHeight="300px" />
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}

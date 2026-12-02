import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getConnection } from "@/lib/actions/connections";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DefinitionList } from "@/components/shared/definition-list";
import { StatusBadge, ConnectionTypeBadge } from "@/components/shared/status-badge";
import { JsonViewer } from "@/components/shared/json-viewer";
import { formatDateTime } from "@/lib/utils";

interface ConnectionDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ConnectionDetailPage({
  params,
}: ConnectionDetailPageProps) {
  const { id } = await params;

  const connection = await getConnection(id);

  if (!connection) {
    notFound();
  }

  const definitionItems: { term: string; description: ReactNode }[] = [
    { term: "ID", description: connection.id.toString() },
    {
      term: "Nano ID",
      description: (
        <code className="code-token">
          {connection.nano_id}
        </code>
      ),
    },
    { term: "Name", description: connection.name },
    {
      term: "Type",
      description: (
        <ConnectionTypeBadge
          type={connection.connectionType as "http" | "mcp" | "sql"}
        />
      ),
    },
    {
      term: "Status",
      description: <StatusBadge status={connection.isActive} />,
    },
    {
      term: "Created By",
      description: connection.createdBy?.fullName || "—",
    },
    { term: "Created", description: formatDateTime(connection.createdAt) },
    { term: "Updated", description: formatDateTime(connection.updatedAt) },
  ];

  // HTTP-specific fields
  if (connection.connectionType === "http") {
    definitionItems.push(
      {
        term: "Base URL",
        description: connection.baseUrl ? (
          <code className="code-token break-all">
            {connection.baseUrl}
          </code>
        ) : (
          "—"
        ),
      },
      { term: "Auth Mode", description: connection.authMode || "none" },
      {
        term: "Timeout",
        description: `${connection.defaultTimeoutMs}ms`,
      }
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title={connection.name}
        breadcrumbs={[
          { label: "Connections", href: "/connections" },
          { label: connection.name },
        ]}
        actions={
          <Button variant="outline" disabled>
            Edit
          </Button>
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

          {connection.defaultHeaders && (
            <Card>
              <CardHeader>
                <CardTitle>Default Headers</CardTitle>
              </CardHeader>
              <CardContent>
                <JsonViewer data={connection.defaultHeaders} />
              </CardContent>
            </Card>
          )}

          {connection.config && (
            <Card>
              <CardHeader>
                <CardTitle>Config</CardTitle>
              </CardHeader>
              <CardContent>
                <JsonViewer data={connection.config} />
              </CardContent>
            </Card>
          )}
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Bound Tools</CardTitle>
            </CardHeader>
            <CardContent>
              {connection.bindings.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No active bindings
                </p>
              ) : (
                <ul className="space-y-2">
                  {connection.bindings.map((binding) => (
                    <li key={binding.id}>
                      <Link
                        href={`/tools/${binding.tool.nano_id}`}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        {binding.tool.displayName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {binding.tool.name}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}

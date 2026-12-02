import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getTenant, getTenantStats } from "@/lib/actions/tenants";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DefinitionList } from "@/components/shared/definition-list";
import { StatusBadge } from "@/components/shared/status-badge";
import { TenantStats } from "../_components/tenant-stats";
import { formatDateTime, formatRelativeDate } from "@/lib/utils";

interface TenantDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function TenantDetailPage({
  params,
}: TenantDetailPageProps) {
  const { id } = await params;

  const tenant = await getTenant(id);

  if (!tenant) {
    notFound();
  }

  const stats = await getTenantStats(tenant.id);

  const definitionItems: { term: string; description: ReactNode }[] = [
    { term: "ID", description: tenant.id.toString() },
    {
      term: "Nano ID",
      description: (
        <code className="code-token">
          {tenant.nano_id}
        </code>
      ),
    },
    { term: "Name", description: tenant.name },
    {
      term: "Slug",
      description: (
        <code className="code-token">
          {tenant.slug}
        </code>
      ),
    },
    {
      term: "Status",
      description: <StatusBadge status={tenant.isActive} />,
    },
    { term: "Created", description: formatDateTime(tenant.createdAt) },
    { term: "Updated", description: formatDateTime(tenant.updatedAt) },
  ];

  return (
    <PageContainer>
      <PageHeader
        title={tenant.name}
        breadcrumbs={[
          { label: "Tenants", href: "/tenants" },
          { label: tenant.name },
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

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.recentRuns.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No recent activity
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tool</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.recentRuns.map((run) => (
                      <TableRow key={run.id}>
                        <TableCell>
                          <Link
                            href={`/tools/${run.tool.nano_id}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {run.tool.displayName}
                          </Link>
                        </TableCell>
                        <TableCell>
                          {run.users?.email || "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={run.status as "started" | "succeeded" | "failed" | "blocked"}
                            showIcon
                          />
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatRelativeDate(run.startedAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <TenantStats
            usersCount={stats.usersCount}
            toolsCount={stats.toolsCount}
            agentsCount={stats.agentsCount}
          />
        </div>
      </div>
    </PageContainer>
  );
}

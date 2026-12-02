import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getUserWithRuns } from "@/lib/actions/users";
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
import { StatusBadge, RoleBadge } from "@/components/shared/status-badge";
import { formatDateTime, formatRelativeDate } from "@/lib/utils";

interface UserDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function UserDetailPage({ params }: UserDetailPageProps) {
  const { id } = await params;

  const data = await getUserWithRuns(id);

  if (!data) {
    notFound();
  }

  const { user, recentRuns } = data;

  const definitionItems: { term: string; description: ReactNode }[] = [
    { term: "ID", description: user.id.toString() },
    {
      term: "Nano ID",
      description: (
        <code className="code-token">
          {user.nano_id}
        </code>
      ),
    },
    { term: "Email", description: user.email },
    { term: "Full Name", description: user.fullName ?? "—" },
    {
      term: "Role",
      description: <RoleBadge role={user.role as "owner" | "admin" | "member"} />,
    },
    {
      term: "Status",
      description: <StatusBadge status={user.isActive} />,
    },
    { term: "Created", description: formatDateTime(user.createdAt) },
    { term: "Updated", description: formatDateTime(user.updatedAt) },
  ];

  return (
    <PageContainer>
      <PageHeader
        title={user.fullName ?? user.email}
        breadcrumbs={[
          { label: "Users", href: "/users" },
          { label: user.fullName ?? user.email },
        ]}
        actions={
          <Button variant="outline" disabled>
            Edit
          </Button>
        }
      />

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
            <CardTitle>Recent Tool Runs</CardTitle>
          </CardHeader>
          <CardContent>
            {recentRuns.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No tool runs by this user
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tool</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Latency</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentRuns.map((run) => (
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
                        <StatusBadge
                          status={run.status as "started" | "succeeded" | "failed" | "blocked"}
                          showIcon
                        />
                      </TableCell>
                      <TableCell>
                        {run.latencyMs ? `${run.latencyMs}ms` : "—"}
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
    </PageContainer>
  );
}

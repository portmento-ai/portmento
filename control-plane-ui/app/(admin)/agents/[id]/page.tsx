import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getAgentWithSkills } from "@/lib/actions/agents";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EditAgentSheet } from "./_components/edit-agent-sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DefinitionList } from "@/components/shared/definition-list";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDateTime } from "@/lib/utils";
import { MODEL_MAP, MODEL_OPTIONS } from "./_components/model-data";

interface AgentDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AgentDetailPage({
  params,
}: AgentDetailPageProps) {
  const { id } = await params;

  const { agent, skills } = await getAgentWithSkills(id);

  if (!agent) {
    notFound();
  }

  const definitionItems: { term: string; description: ReactNode }[] = [
    { term: "ID", description: agent.id.toString() },
    {
      term: "Nano ID",
      description: (
        <code className="code-token">
          {agent.nano_id}
        </code>
      ),
    },
    { term: "Name", description: agent.name },
    { term: "Description", description: agent.description || "—" },
    {
      term: "Status",
      description: <StatusBadge status={agent.isActive} />,
    },
    {
      term: "Version",
      description: (
        <code className="code-token">
          v{agent.version}
        </code>
      ),
    },
    { term: "Created By", description: agent.createdBy?.fullName || "—" },
    { term: "Created", description: formatDateTime(agent.createdAt) },
    { term: "Updated", description: formatDateTime(agent.updatedAt) },
  ];

  return (
    <PageContainer>
      <PageHeader
        title={agent.name}
        breadcrumbs={[
          { label: "Agents", href: "/agents" },
          { label: agent.name },
        ]}
        actions={<EditAgentSheet agent={agent} />}
      />

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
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
                <CardTitle>System Prompt</CardTitle>
              </CardHeader>
              <CardContent>
                {agent.systemPrompt ? (
                  <ScrollArea className="h-[400px] rounded-md border bg-muted/50 p-4">
                    <pre className="font-mono text-sm whitespace-pre-wrap">
                      {agent.systemPrompt}
                    </pre>
                  </ScrollArea>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No system prompt defined
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="skills">
          <Card>
            <CardHeader>
              <CardTitle>Available Skills</CardTitle>
            </CardHeader>
            <CardContent>
              {skills.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No active skills available
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {skills.map((skill) => (
                    <Link
                      key={skill.nano_id}
                      href={`/skills/${skill.nano_id}`}
                      className="block rounded-lg border p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium">{skill.name}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {skill.contentType.split("/")[1]}
                        </Badge>
                      </div>
                      {skill.description && (
                        <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                          {skill.description}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}

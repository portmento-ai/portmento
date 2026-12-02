"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { notFound, useParams } from "next/navigation";
import { Copy, Check } from "lucide-react";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EditSkillSheet } from "./_components/edit-skill-sheet";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DefinitionList } from "@/components/shared/definition-list";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDateTime } from "@/lib/utils";
import { getSkill } from "@/lib/actions/skills";
import { useCopy } from "@/lib/hooks/use-copy";

type SkillData = Awaited<ReturnType<typeof getSkill>>;

export default function SkillDetailPage() {
  const params = useParams();
  const [skill, setSkill] = useState<SkillData>(null);
  const [loadedSkillId, setLoadedSkillId] = useState<string | null>(null);
  const { copied, copy } = useCopy();

  const skillId = params.id as string;

  useEffect(() => {
    if (skillId) {
      getSkill(skillId).then((data) => {
        setSkill(data);
        setLoadedSkillId(skillId);
      });
    }
  }, [skillId]);

  const handleCopy = () => {
    if (activeSkill?.content) copy(activeSkill.content);
  };

  const isLoaded = Boolean(skillId && loadedSkillId === skillId);
  const activeSkill = isLoaded ? skill : null;
  const loading = !isLoaded;

  if (loading) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center py-12">
          <div className="text-sm text-muted-foreground">Loading...</div>
        </div>
      </PageContainer>
    );
  }

  if (!activeSkill) {
    notFound();
  }

  const definitionItems: { term: string; description: ReactNode }[] = [
    { term: "ID", description: activeSkill.id.toString() },
    {
      term: "Nano ID",
      description: (
        <code className="code-token">
          {activeSkill.nano_id}
        </code>
      ),
    },
    {
      term: "Name",
      description: (
        <code className="code-token">
          {activeSkill.name}
        </code>
      ),
    },
    { term: "Description", description: activeSkill.description || "—" },
    {
      term: "Content Type",
      description: (
        <Badge variant="secondary">
          {activeSkill.contentType.split("/")[1]}
        </Badge>
      ),
    },
    {
      term: "Enforce Tools",
      description: activeSkill.enforceAllowedTools ? (
        <Badge variant="warning">Enforced</Badge>
      ) : (
        "No"
      ),
    },
    {
      term: "Status",
      description: <StatusBadge status={activeSkill.isActive} />,
    },
    {
      term: "Version",
      description: (
        <code className="code-token">
          v{activeSkill.version}
        </code>
      ),
    },
    { term: "Created By", description: activeSkill.createdBy?.fullName || "—" },
    { term: "Created", description: formatDateTime(activeSkill.createdAt) },
    { term: "Updated", description: formatDateTime(activeSkill.updatedAt) },
  ];

  return (
    <PageContainer>
      <PageHeader
        title={activeSkill.name}
        breadcrumbs={[
          { label: "Skills", href: "/skills" },
          { label: activeSkill.name },
        ]}
        actions={
          <EditSkillSheet
            skill={{
              nano_id: activeSkill.nano_id,
              name: activeSkill.name,
              description: activeSkill.description,
              content: activeSkill.content,
              contentType: activeSkill.contentType,
              enforceAllowedTools: activeSkill.enforceAllowedTools,
              isActive: activeSkill.isActive,
            }}
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_500px]">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <DefinitionList items={definitionItems} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Content</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="gap-2"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-green-500" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy
                </>
              )}
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px] rounded-md border bg-muted/50 p-4">
              {activeSkill.contentType === "text/markdown" ? (
                <pre className="font-mono text-sm whitespace-pre-wrap">
                  {activeSkill.content}
                </pre>
              ) : (
                <pre className="font-mono text-sm whitespace-pre-wrap">
                  {activeSkill.content}
                </pre>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}

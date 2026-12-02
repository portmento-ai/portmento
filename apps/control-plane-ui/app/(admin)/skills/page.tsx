import { Sparkles } from "lucide-react";
import { getSkills } from "@/lib/actions/skills";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { columns } from "./_components/columns";
import { CreateSkillSheet } from "./_components/create-skill-sheet";

export default async function SkillsPage() {
  const skills = await getSkills();

  return (
    <PageContainer>
      <PageHeader
        title="Skills"
        description="Manage reusable skill definitions"
        actions={<CreateSkillSheet />}
      />

      {skills.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No skills"
          description="Get started by creating your first skill."
        />
      ) : (
        <DataTable
          columns={columns}
          data={skills}
          searchKey="name"
          searchPlaceholder="Search skills..."
        />
      )}
    </PageContainer>
  );
}

import { BookOpen } from "lucide-react";
import { getScenarios } from "@/lib/actions/scenarios";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ScenariosTable } from "./_components/scenarios-table";
import { CreateScenarioSheet } from "./_components/create-scenario-sheet";

interface ScenariosPageProps {
  searchParams: Promise<{ status?: string; search?: string }>;
}

export default async function ScenariosPage({ searchParams }: ScenariosPageProps) {
  const params = await searchParams;

  const data = await getScenarios({
    status: params.status,
    search: params.search,
    size: 200,
  });

  const scenarios = data.items;

  return (
    <PageContainer>
      <PageHeader
        title="Scenarios"
        description="Test case library — author, version, and manage your eval scenarios"
        actions={<CreateScenarioSheet />}
      />

      {scenarios.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No scenarios"
          description="Create your first scenario to start building eval suites."
        />
      ) : (
        <ScenariosTable scenarios={scenarios} />
      )}
    </PageContainer>
  );
}

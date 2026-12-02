import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JsonViewer } from "@/components/shared/json-viewer";
import { DefinitionList } from "@/components/shared/definition-list";
import { ScenarioStatusBadge } from "@/components/shared/eval-badges";
import type { ScenarioDetail } from "@/types/evals";

interface DefinitionTabProps {
  scenario: ScenarioDetail;
}

export function DefinitionTab({ scenario }: DefinitionTabProps) {
  const v = scenario.latestVersion;

  const metaItems = [
    { term: "Status", description: <ScenarioStatusBadge status={scenario.status} /> },
    { term: "Agent", description: scenario.agentName ?? "—" },
    { term: "Version", description: `v${scenario.version}` },
    { term: "Owner", description: scenario.ownerName ?? "—" },
    { term: "Persona", description: v.persona ?? "—" },
    { term: "Category", description: v.category ?? "—" },
    {
      term: "Tags",
      description: v.tags.length > 0
        ? <div className="flex flex-wrap gap-1">{v.tags.map((t) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}</div>
        : "—",
    },
    { term: "Input type", description: <Badge variant="outline" className="capitalize">{v.inputType.replace("_", "-")}</Badge> },
    { term: "Side-effect policy", description: v.sideEffectPolicy ?? "—" },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Scenario definition</CardTitle>
        </CardHeader>
        <CardContent>
          <DefinitionList items={metaItems} />
          {v.notes && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-xs text-muted-foreground mb-1">Notes</p>
              <p className="text-sm whitespace-pre-wrap">{v.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Conversation turns</CardTitle>
        </CardHeader>
        <CardContent>
          <JsonViewer data={v.conversationTurns} maxHeight="400px" />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Expected tools</CardTitle>
          </CardHeader>
          <CardContent>
            {v.expectedTools.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {v.expectedTools.map((t) => (
                  <Badge key={t} variant="secondary">{t}</Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">None specified</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Forbidden tools</CardTitle>
          </CardHeader>
          <CardContent>
            {v.forbiddenTools.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {v.forbiddenTools.map((t) => (
                  <Badge key={t} variant="error">{t}</Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">None specified</p>
            )}
          </CardContent>
        </Card>
      </div>

      {v.preconditions && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Preconditions / fixtures</CardTitle>
          </CardHeader>
          <CardContent>
            <JsonViewer data={v.preconditions} maxHeight="250px" />
          </CardContent>
        </Card>
      )}

      {v.expectedOutcome && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Expected outcome</CardTitle>
          </CardHeader>
          <CardContent>
            <JsonViewer data={v.expectedOutcome} maxHeight="250px" />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

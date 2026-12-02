import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JsonViewer } from "@/components/shared/json-viewer";
import { formatDateTime } from "@/lib/utils";
import { GitCommitHorizontal } from "lucide-react";
import type { ScenarioVersion } from "@/types/evals";

interface VersionsTabProps {
  versions: ScenarioVersion[];
  currentVersion: number;
}

export function VersionsTab({ versions, currentVersion }: VersionsTabProps) {
  if (versions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-16 text-center">
        <GitCommitHorizontal className="h-8 w-8 text-muted-foreground mb-3" />
        <p className="text-sm font-medium">No versions found</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-5 top-4 bottom-4 w-px bg-border" />

      <div className="space-y-4">
        {versions.map((v) => {
          const isCurrent = v.version === currentVersion;
          return (
            <div key={v.nanoId} className="relative flex gap-4 pl-12">
              {/* Dot */}
              <div className={`absolute left-[14px] top-4 h-2.5 w-2.5 rounded-full border-2 ${isCurrent ? "bg-primary border-primary" : "bg-background border-muted-foreground"}`} />

              <Card className="flex-1">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-sm font-semibold">v{v.version}</span>
                      {isCurrent && (
                        <Badge variant="success" className="text-xs">Current</Badge>
                      )}
                      <Badge variant="outline" className="text-xs capitalize">
                        {v.inputType.replace("_", "-")}
                      </Badge>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-muted-foreground">{formatDateTime(v.createdAt)}</p>
                      {v.createdByName && (
                        <p className="text-xs text-muted-foreground">{v.createdByName}</p>
                      )}
                    </div>
                  </div>

                  <p className="text-sm font-medium mb-1">{v.name}</p>
                  {v.description && (
                    <p className="text-xs text-muted-foreground mb-3">{v.description}</p>
                  )}

                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {v.persona && <span>Persona: <span className="text-foreground">{v.persona}</span></span>}
                    {v.category && <span>Category: <span className="text-foreground">{v.category}</span></span>}
                    {v.tags.length > 0 && (
                      <div className="flex gap-1">
                        {v.tags.map((t) => (
                          <Badge key={t} variant="secondary" className="text-xs px-1.5 py-0">{t}</Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {v.notes && (
                    <p className="mt-2 text-xs text-muted-foreground border-t pt-2">{v.notes}</p>
                  )}

                  <details className="mt-3 group">
                    <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                      View conversation turns
                    </summary>
                    <div className="mt-2">
                      <JsonViewer data={v.conversationTurns} maxHeight="200px" />
                    </div>
                  </details>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
}

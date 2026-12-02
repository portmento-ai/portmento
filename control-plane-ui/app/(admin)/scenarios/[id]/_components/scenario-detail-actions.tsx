"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MoreHorizontal, Copy, Archive, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { archiveScenario, duplicateScenario } from "@/lib/actions/scenarios";
import type { Scenario } from "@/types/evals";

interface ScenarioDetailActionsProps {
  scenario: Scenario;
}

export function ScenarioDetailActions({ scenario }: ScenarioDetailActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDuplicate = async () => {
    setLoading(true);
    const result = await duplicateScenario(scenario.nanoId);
    setLoading(false);
    if (result.success) {
      toast.success("Scenario duplicated");
      router.push(`/scenarios/${result.data.nanoId}`);
    } else {
      toast.error(result.error);
    }
  };

  const handleArchive = async () => {
    if (!confirm(`Archive "${scenario.name}"? This cannot be used in new eval runs.`)) return;
    setLoading(true);
    const result = await archiveScenario(scenario.nanoId);
    setLoading(false);
    if (result.success) {
      toast.success("Scenario archived");
      router.refresh();
    } else {
      toast.error(result.error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" disabled={loading}>
          <MoreHorizontal className="h-4 w-4 mr-1.5" />
          Actions
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleDuplicate}>
          <Copy className="h-4 w-4 mr-2" />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem disabled title="Coming soon">
          <RotateCcw className="h-4 w-4 mr-2" />
          Replay
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleArchive}
          disabled={scenario.status === "archived"}
          className="text-destructive focus:text-destructive"
        >
          <Archive className="h-4 w-4 mr-2" />
          Archive
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

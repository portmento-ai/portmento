"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MoreHorizontal, Copy, Archive, ExternalLink } from "lucide-react";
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

interface ScenarioRowActionsProps {
  scenario: Scenario;
}

export function ScenarioRowActions({ scenario }: ScenarioRowActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDuplicate = async (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const handleArchive = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Archive "${scenario.name}"?`)) return;
    setLoading(true);
    const result = await archiveScenario(scenario.nanoId);
    setLoading(false);
    if (result.success) {
      toast.success("Scenario archived");
    } else {
      toast.error(result.error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
        <Button variant="ghost" size="icon" className="h-7 w-7" disabled={loading}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onClick={() => router.push(`/scenarios/${scenario.nanoId}`)}>
          <ExternalLink className="h-4 w-4 mr-2" />
          View detail
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDuplicate}>
          <Copy className="h-4 w-4 mr-2" />
          Duplicate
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

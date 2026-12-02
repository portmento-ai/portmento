"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

const ALL = "all";

export function EvalRunFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const status = searchParams.get("status") ?? ALL;
  const environment = searchParams.get("environment") ?? ALL;
  const triggerSource = searchParams.get("triggerSource") ?? ALL;

  const setFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === ALL) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      router.push(`/evals?${params.toString()}`);
    },
    [router, searchParams],
  );

  const hasFilters = status !== ALL || environment !== ALL || triggerSource !== ALL;

  const clearFilters = () => {
    router.push("/evals");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={status} onValueChange={(v) => setFilter("status", v)}>
        <SelectTrigger className="w-[140px] h-8 text-sm">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All statuses</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="running">Running</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="failed">Failed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>

      <Select value={environment} onValueChange={(v) => setFilter("environment", v)}>
        <SelectTrigger className="w-[140px] h-8 text-sm">
          <SelectValue placeholder="Environment" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All envs</SelectItem>
          <SelectItem value="sandbox">Sandbox</SelectItem>
          <SelectItem value="dev">Dev</SelectItem>
          <SelectItem value="staging">Staging</SelectItem>
          <SelectItem value="prod">Prod</SelectItem>
        </SelectContent>
      </Select>

      <Select value={triggerSource} onValueChange={(v) => setFilter("triggerSource", v)}>
        <SelectTrigger className="w-[150px] h-8 text-sm">
          <SelectValue placeholder="Trigger" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All triggers</SelectItem>
          <SelectItem value="manual">Manual</SelectItem>
          <SelectItem value="ci">CI</SelectItem>
          <SelectItem value="scheduled">Scheduled</SelectItem>
          <SelectItem value="pre_release">Pre-release</SelectItem>
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2">
          <X className="h-3.5 w-3.5 mr-1" />
          Clear
        </Button>
      )}
    </div>
  );
}

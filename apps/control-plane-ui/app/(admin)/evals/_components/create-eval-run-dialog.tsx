"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createEvalRun } from "@/lib/actions/eval-runs";

export function CreateEvalRunDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    agentNanoId: "",
    scenarioSetNanoId: "",
    environment: "sandbox",
    triggerSource: "manual",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.agentNanoId.trim()) {
      toast.error("Agent ID is required");
      return;
    }
    setLoading(true);
    const result = await createEvalRun({
      name: form.name || undefined,
      agentNanoId: form.agentNanoId.trim(),
      scenarioSetNanoId: form.scenarioSetNanoId.trim() || undefined,
      environment: form.environment,
      triggerSource: form.triggerSource,
    });
    setLoading(false);
    if (result.success) {
      toast.success("Eval run created");
      setOpen(false);
      setForm({ name: "", agentNanoId: "", scenarioSetNanoId: "", environment: "sandbox", triggerSource: "manual" });
      router.push(`/evals/${result.data.nanoId}`);
    } else {
      toast.error(result.error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Run
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Create Eval Run</DialogTitle>
          <DialogDescription>
            Trigger a new evaluation run against an agent.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Run name (optional)</Label>
            <Input
              id="name"
              placeholder="e.g. Regression check v2.3"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="agentNanoId">Agent ID *</Label>
            <Input
              id="agentNanoId"
              placeholder="Agent nano ID"
              value={form.agentNanoId}
              onChange={(e) => setForm((f) => ({ ...f, agentNanoId: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="scenarioSetNanoId">Scenario Set ID (optional)</Label>
            <Input
              id="scenarioSetNanoId"
              placeholder="Scenario set nano ID"
              value={form.scenarioSetNanoId}
              onChange={(e) => setForm((f) => ({ ...f, scenarioSetNanoId: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Environment</Label>
              <Select
                value={form.environment}
                onValueChange={(v) => setForm((f) => ({ ...f, environment: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandbox">Sandbox</SelectItem>
                  <SelectItem value="dev">Dev</SelectItem>
                  <SelectItem value="staging">Staging</SelectItem>
                  <SelectItem value="prod">Prod</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Trigger</Label>
              <Select
                value={form.triggerSource}
                onValueChange={(v) => setForm((f) => ({ ...f, triggerSource: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="ci">CI</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="pre_release">Pre-release</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Run"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

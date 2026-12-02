"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { createScenario } from "@/lib/actions/scenarios";

const DEFAULT_TURNS = JSON.stringify(
  [{ role: "user", content: "Hello, please help me with..." }],
  null,
  2,
);

export function CreateScenarioSheet() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [form, setForm] = useState({
    agentNanoId: "",
    name: "",
    description: "",
    persona: "",
    category: "",
    tags: [] as string[],
    inputType: "single_turn",
    conversationTurnsRaw: DEFAULT_TURNS,
    expectedOutcomeRaw: "",
    expectedToolsRaw: "",
    forbiddenToolsRaw: "",
    sideEffectPolicy: "",
    notes: "",
  });

  const addTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !form.tags.includes(tag)) {
      setForm((f) => ({ ...f, tags: [...f.tags, tag] }));
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.agentNanoId.trim() || !form.name.trim()) {
      toast.error("Agent ID and name are required");
      return;
    }

    let conversationTurns: unknown;
    try {
      conversationTurns = JSON.parse(form.conversationTurnsRaw);
    } catch {
      toast.error("Conversation turns must be valid JSON");
      return;
    }

    const splitLines = (raw: string) =>
      raw.split("\n").map((s) => s.trim()).filter(Boolean);

    setLoading(true);
    const result = await createScenario({
      agentNanoId: form.agentNanoId.trim(),
      name: form.name.trim(),
      description: form.description || undefined,
      persona: form.persona || undefined,
      category: form.category || undefined,
      tags: form.tags.length > 0 ? form.tags : undefined,
      inputType: form.inputType,
      conversationTurns,
      expectedTools: form.expectedToolsRaw ? splitLines(form.expectedToolsRaw) : undefined,
      forbiddenTools: form.forbiddenToolsRaw ? splitLines(form.forbiddenToolsRaw) : undefined,
      sideEffectPolicy: form.sideEffectPolicy || undefined,
      notes: form.notes || undefined,
    });
    setLoading(false);

    if (result.success) {
      toast.success("Scenario created");
      setOpen(false);
      router.push(`/scenarios/${result.data.nanoId}`);
    } else {
      toast.error(result.error);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Scenario
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[640px] sm:max-w-[640px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create Scenario</SheetTitle>
          <SheetDescription>
            Define a new test scenario for your eval suites.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-5 py-6">
          {/* Identity */}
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
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              placeholder="e.g. Customer asks for refund on expired order"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Purpose / description</Label>
            <Textarea
              id="description"
              rows={2}
              placeholder="What does this scenario test?"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Persona</Label>
              <Input
                placeholder="e.g. Frustrated customer"
                value={form.persona}
                onChange={(e) => setForm((f) => ({ ...f, persona: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input
                placeholder="e.g. refunds, billing"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                className="flex-1"
              />
              <Button type="button" variant="outline" size="sm" onClick={addTag}>Add</Button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {form.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <Separator />

          {/* Conversation */}
          <div className="space-y-1.5">
            <Label>Input type</Label>
            <Select value={form.inputType} onValueChange={(v) => setForm((f) => ({ ...f, inputType: v }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single_turn">Single-turn</SelectItem>
                <SelectItem value="multi_turn">Multi-turn</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="turns">Conversation turns * (JSON)</Label>
            <Textarea
              id="turns"
              rows={8}
              className="font-mono text-xs"
              value={form.conversationTurnsRaw}
              onChange={(e) => setForm((f) => ({ ...f, conversationTurnsRaw: e.target.value }))}
              placeholder='[{"role": "user", "content": "..."}]'
            />
          </div>

          <Separator />

          {/* Expected */}
          <div className="space-y-1.5">
            <Label htmlFor="expectedTools">Expected tools (one per line)</Label>
            <Textarea
              id="expectedTools"
              rows={3}
              className="font-mono text-xs"
              placeholder={"search_orders\nprocess_refund"}
              value={form.expectedToolsRaw}
              onChange={(e) => setForm((f) => ({ ...f, expectedToolsRaw: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="forbiddenTools">Forbidden tools (one per line)</Label>
            <Textarea
              id="forbiddenTools"
              rows={2}
              className="font-mono text-xs"
              value={form.forbiddenToolsRaw}
              onChange={(e) => setForm((f) => ({ ...f, forbiddenToolsRaw: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sideEffectPolicy">Side-effect policy</Label>
            <Input
              id="sideEffectPolicy"
              placeholder="e.g. read-only, no-email"
              value={form.sideEffectPolicy}
              onChange={(e) => setForm((f) => ({ ...f, sideEffectPolicy: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Scenario"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

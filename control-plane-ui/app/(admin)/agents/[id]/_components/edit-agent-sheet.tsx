"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import { toast } from "sonner";
import { Check, Pencil } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { updateAgent } from "@/lib/actions/agents";

// ── Provider icons ──────────────────────────────────────────────────────────

function OpenAIIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
  );
}

function AnthropicIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.827 3.52h3.603L24 20.48h-3.603l-6.57-16.96zm-7.258 0h3.767L16.906 20.48h-3.674l-1.489-4.063H5.596l-1.49 4.063H.5L6.569 3.52zM9.856 13.545l-2.469-6.725-2.462 6.725h4.931z" />
    </svg>
  );
}

// ── Model data ──────────────────────────────────────────────────────────────

const MODEL_OPTIONS = [
  {
    provider: "openai",
    label: "OpenAI",
    icon: OpenAIIcon,
    models: [
      { id: "gpt-5.4", label: "GPT-5.4", tag: "latest", desc: "Most capable" },
      { id: "gpt-4.1", label: "GPT-4.1", tag: null, desc: "Strong all-rounder" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 Mini", tag: "fast", desc: "Fast & affordable" },
      { id: "gpt-4.1-nano", label: "GPT-4.1 Nano", tag: "cheapest", desc: "Ultra low cost" },
      { id: "gpt-4o", label: "GPT-4o", tag: null, desc: "Multimodal" },
      { id: "gpt-4o-mini", label: "GPT-4o Mini", tag: null, desc: "Compact multimodal" },
    ],
  },
  {
    provider: "anthropic",
    label: "Anthropic",
    icon: AnthropicIcon,
    models: [
      { id: "claude-opus-4-6", label: "Claude Opus 4.6", tag: "latest", desc: "Most capable" },
      { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6", tag: null, desc: "Balanced" },
      { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5", tag: "fast", desc: "Fast & affordable" },
    ],
  },
] as const;

const MODEL_MAP = new Map(
  MODEL_OPTIONS.flatMap((g) =>
    g.models.map((m) => [
      `${g.provider}:${m.id}`,
      { ...m, provider: g.provider, providerLabel: g.label, Icon: g.icon },
    ])
  )
);

// ── Edit Agent Sheet ────────────────────────────────────────────────────────

interface EditAgentSheetProps {
  agent: {
    nano_id: string;
    name: string;
    description: string | null;
    systemPrompt: string;
    isActive: boolean;
    model: string | null;
    modelProvider: string | null;
  };
}

export function EditAgentSheet({ agent }: EditAgentSheetProps) {
  const [open, setOpen] = useState(false);
  const [modelDialogOpen, setModelDialogOpen] = useState(false);
  const router = useRouter();

  const form = useFormik({
    initialValues: {
      name: agent.name,
      description: agent.description ?? "",
      systemPrompt: agent.systemPrompt,
      isActive: agent.isActive,
      model: agent.model ?? "",
      modelProvider: agent.modelProvider ?? "",
    },
    enableReinitialize: true,
    onSubmit: async (values) => {
      const result = await updateAgent(agent.nano_id, {
        name: values.name,
        description: values.description || undefined,
        systemPrompt: values.systemPrompt,
        isActive: values.isActive,
        model: values.model || undefined,
        modelProvider: values.modelProvider || undefined,
      });
      if (result.success) {
        toast.success("Agent updated");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    },
  });

  const currentKey = form.values.model && form.values.modelProvider
    ? `${form.values.modelProvider}:${form.values.model}`
    : "";
  const currentInfo = currentKey ? MODEL_MAP.get(currentKey) : null;

  function handleModelSelect(provider: string, modelId: string) {
    form.setFieldValue("model", modelId);
    form.setFieldValue("modelProvider", provider);
    setModelDialogOpen(false);
  }

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline">
            <Pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </SheetTrigger>
        <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Agent</SheetTitle>
            <SheetDescription>Update the agent configuration.</SheetDescription>
          </SheetHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit} className="space-y-6 py-6">
              <FormField
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea rows={2} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">Model</label>
                <button
                  type="button"
                  onClick={() => setModelDialogOpen(true)}
                  className="flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left outline-none transition-colors motion-reduce:transition-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {currentInfo ? (
                    <>
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                        <currentInfo.Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{currentInfo.label}</span>
                          {currentInfo.tag && (
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              {currentInfo.tag}
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">{currentInfo.providerLabel}</span>
                      </div>
                    </>
                  ) : (
                    <span className="text-sm text-muted-foreground">Select a model...</span>
                  )}
                  <Pencil className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </button>
                {!currentInfo && (
                  <p className="text-[0.8rem] text-muted-foreground">
                    Defaults to gpt-4o-mini if not set
                  </p>
                )}
              </div>

              <Separator />

              <FormField
                name="systemPrompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>System Prompt</FormLabel>
                    <FormControl>
                      <Textarea className="font-mono text-sm" rows={16} {...field} />
                    </FormControl>
                    <FormDescription>
                      The system instructions that define the agent&apos;s behavior
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Separator />

              <FormField
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Active</FormLabel>
                      <FormDescription>Enable this agent for use</FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={(v) => form.setFieldValue("isActive", v)}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <SheetFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={form.isSubmitting}>
                  {form.isSubmitting ? "Saving..." : "Save"}
                </Button>
              </SheetFooter>
            </form>
          </Form>
        </SheetContent>
      </Sheet>

      {/* Model selector dialog */}
      <Dialog open={modelDialogOpen} onOpenChange={setModelDialogOpen}>
        <DialogContent className="sm:max-w-[760px]">
          <DialogHeader>
            <DialogTitle>Select Model</DialogTitle>
            <DialogDescription>
              Choose the LLM that powers this agent.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 pt-2">
            {currentInfo && (
              <div className="flex items-center gap-3 rounded-xl border bg-muted/30 px-4 py-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-background">
                  <currentInfo.Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{currentInfo.label}</span>
                    {currentInfo.tag && (
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                        {currentInfo.tag}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Current selection from {currentInfo.providerLabel}
                  </p>
                </div>
              </div>
            )}
            {MODEL_OPTIONS.map((group) => {
              const Icon = group.icon;
              return (
                <div
                  key={group.provider}
                  role="group"
                  aria-label={group.label}
                  className="rounded-xl border p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md border bg-muted/40">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <span className="text-sm font-semibold">{group.label}</span>
                        <p className="text-xs text-muted-foreground">
                          {group.models.length} model{group.models.length > 1 ? "s" : ""} available
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                      Provider
                    </span>
                  </div>
                  <div className="grid gap-2 md:grid-cols-2">
                    {group.models.map((m) => {
                      const key = `${group.provider}:${m.id}`;
                      const isSelected = key === currentKey;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleModelSelect(group.provider, m.id)}
                          className={cn(
                            "flex min-h-[84px] items-start justify-between rounded-lg border px-3.5 py-3 text-left transition-colors motion-reduce:transition-none outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            "hover:bg-muted/50",
                            isSelected && "border-primary bg-primary/5"
                          )}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">{m.label}</span>
                              {m.tag && (
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                  {m.tag}
                                </Badge>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">{m.desc}</p>
                          </div>
                          {isSelected && <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

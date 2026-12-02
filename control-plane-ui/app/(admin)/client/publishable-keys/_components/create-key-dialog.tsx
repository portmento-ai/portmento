"use client";

import { useState } from "react";
import { useFormik } from "formik";
import { Plus, Copy, Check, AlertTriangle } from "lucide-react";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createPublishableKey } from "@/lib/actions/publishable-keys";
import { useCopy } from "@/lib/hooks/use-copy";
import type { Agent } from "@prisma/client";

interface CreateKeyDialogProps {
  agents: Agent[];
}

export function CreateKeyDialog({ agents }: CreateKeyDialogProps) {
  const [open, setOpen] = useState(false);
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const { copied, copy } = useCopy();

  const form = useFormik({
    initialValues: {
      name: "",
      environment: "prod" as "dev" | "staging" | "prod",
      agent_id: "" as string,
    },
    onSubmit: async (values) => {
      const result = await createPublishableKey({
        name: values.name || undefined,
        environment: values.environment,
        agent_id: values.agent_id ? Number(values.agent_id) : undefined,
      });
      if (result.success) {
        setCreatedKey(result.data.publishable_key);
      } else {
        toast.error(result.error);
      }
    },
  });

  const handleCopy = () => {
    if (createdKey) copy(createdKey);
  };

  const handleClose = () => {
    setOpen(false);
    setCreatedKey(null);
    form.resetForm();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); else setOpen(true); }}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Client ID
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {createdKey ? "Client ID Created" : "Create Client ID"}
          </DialogTitle>
          <DialogDescription>
            {createdKey
              ? "Copy this key now — it will not be shown again."
              : "Generate a new client ID for API authentication."}
          </DialogDescription>
        </DialogHeader>

        {createdKey ? (
          <div className="space-y-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                This key will not be shown again. Copy it now and store it securely.
              </AlertDescription>
            </Alert>
            <div className="flex items-center gap-2 rounded-lg border bg-muted p-3">
              <code className="flex-1 font-mono text-sm break-all">{createdKey}</code>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={handleCopy}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <DialogFooter>
              <Button onClick={handleClose}>Done</Button>
            </DialogFooter>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit} className="space-y-4">
              <FormField
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Production client" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="environment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Environment</FormLabel>
                    <Select
                      onValueChange={(v) => form.setFieldValue("environment", v)}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="dev">Development</SelectItem>
                        <SelectItem value="staging">Staging</SelectItem>
                        <SelectItem value="prod">Production</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="agent_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agent (optional)</FormLabel>
                    <Select
                      onValueChange={(v) => form.setFieldValue("agent_id", v === "none" ? "" : v)}
                      value={field.value || "none"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="No agent" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">No agent</SelectItem>
                        {agents.map((agent) => (
                          <SelectItem key={agent.id} value={String(agent.id)}>
                            {agent.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={form.isSubmitting}>
                  {form.isSubmitting ? "Generating..." : "Generate"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}

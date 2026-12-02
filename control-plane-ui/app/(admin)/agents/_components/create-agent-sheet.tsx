"use client";

import { useState } from "react";
import { useFormik } from "formik";
import { toast } from "sonner";
import { Plus } from "lucide-react";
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
import { createAgentSchema, type CreateAgentInput } from "@/lib/validators/agent";
import { createAgent } from "@/lib/actions/agents";
import { makeFormikValidate } from "@/lib/formik";

const systemPromptPlaceholder = `You are a helpful assistant that...

## Guidelines
- Be concise and accurate
- Follow the user's instructions
- Use available tools when appropriate
- update_settings: Modify user settings`;

export function CreateAgentSheet() {
  const [open, setOpen] = useState(false);

  const form = useFormik<CreateAgentInput>({
    initialValues: {
      name: "",
      description: "",
      systemPrompt: "",
      isActive: true,
    },
    validate: makeFormikValidate(createAgentSchema),
    onSubmit: async (values, helpers) => {
      const result = await createAgent(values);
      if (result.success) {
        toast.success("Agent created successfully");
        setOpen(false);
        helpers.resetForm();
      } else {
        toast.error(result.error);
      }
    },
  });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Agent
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create Agent</SheetTitle>
          <SheetDescription>
            Define a new agent with its system prompt and configuration.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit} className="space-y-6 py-6">
            <FormField
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Customer Support Agent" {...field} />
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
                    <Textarea
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <FormField
              name="systemPrompt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>System Prompt</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={systemPromptPlaceholder}
                      className="font-mono text-sm"
                      rows={12}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    The system instructions that define the agent&apos;s behavior
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Active</FormLabel>
                    <FormDescription>
                      Enable this agent for use
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        form.setFieldValue("isActive", checked)
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <SheetFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={form.isSubmitting}>
                {form.isSubmitting ? "Creating..." : "Create"}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}

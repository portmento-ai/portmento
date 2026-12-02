"use client";

import { useState } from "react";
import { useFormik } from "formik";
import { toast } from "sonner";
import { Plus, AlertCircle } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createSkillSchema, type CreateSkillInput } from "@/lib/validators/skill";
import { createSkill } from "@/lib/actions/skills";
import { makeFormikValidate } from "@/lib/formik";

const markdownPlaceholder = `# Skill Name

## Description
This skill provides instructions for...

## Guidelines
1. First step
2. Second step
3. Third step

## Examples
\`\`\`
Example usage here
\`\`\`
`;

export function CreateSkillSheet() {
  const [open, setOpen] = useState(false);

  const form = useFormik<CreateSkillInput>({
    initialValues: {
      name: "",
      description: "",
      content: "",
      contentType: "text/markdown",
      enforceAllowedTools: false,
      isActive: true,
    },
    validate: makeFormikValidate(createSkillSchema),
    onSubmit: async (values, helpers) => {
      const result = await createSkill(values);
      if (result.success) {
        toast.success("Skill created successfully");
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
          Create Skill
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create Skill</SheetTitle>
          <SheetDescription>
            Define a new skill with instructions and content.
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
                    <Input
                      placeholder="code-review"
                      className="font-mono"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Lowercase letters, numbers, underscores, and hyphens only
                  </FormDescription>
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
                      placeholder="A skill for performing code reviews..."
                      rows={2}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <FormField
              name="contentType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content Type</FormLabel>
                  <Select
                    onValueChange={(value) =>
                      form.setFieldValue("contentType", value)
                    }
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select content type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="text/markdown">Markdown</SelectItem>
                      <SelectItem value="text/plain">Plain Text</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={markdownPlaceholder}
                      className="font-mono text-sm"
                      rows={16}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <FormField
              name="enforceAllowedTools"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Enforce Allowed Tools</FormLabel>
                    <FormDescription>
                      Restrict agent to only use tools defined in this skill
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        form.setFieldValue("enforceAllowedTools", checked)
                      }
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {form.values.enforceAllowedTools && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  When enabled, the agent will only be able to use tools
                  explicitly listed in this skill&apos;s content.
                </AlertDescription>
              </Alert>
            )}

            <FormField
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Active</FormLabel>
                    <FormDescription>
                      Enable this skill for use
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

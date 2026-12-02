"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import { toast } from "sonner";
import { AlertCircle, Pencil } from "lucide-react";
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
import { updateSkill } from "@/lib/actions/skills";
import { makeFormikValidate } from "@/lib/formik";
import { createSkillSchema } from "@/lib/validators/skill";

interface EditSkillSheetProps {
  skill: {
    nano_id: string;
    name: string;
    description: string | null;
    content: string;
    contentType: string;
    enforceAllowedTools: boolean;
    isActive: boolean;
  };
}

export function EditSkillSheet({ skill }: EditSkillSheetProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const form = useFormik({
    initialValues: {
      name: skill.name,
      description: skill.description ?? "",
      content: skill.content,
      contentType: skill.contentType as "text/markdown" | "text/plain",
      enforceAllowedTools: skill.enforceAllowedTools,
      isActive: skill.isActive,
    },
    enableReinitialize: true,
    validate: makeFormikValidate(createSkillSchema),
    onSubmit: async (values) => {
      const result = await updateSkill(skill.nano_id, {
        name: values.name,
        description: values.description || undefined,
        content: values.content,
        contentType: values.contentType,
        enforceAllowedTools: values.enforceAllowedTools,
        isActive: values.isActive,
      });
      if (result.success) {
        toast.success("Skill updated");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    },
  });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline">
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Edit Skill</SheetTitle>
          <SheetDescription>Update the skill configuration.</SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit} className="space-y-6 py-6">
            <FormField
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input className="font-mono" {...field} />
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
                    <Textarea rows={2} {...field} />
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
  );
}

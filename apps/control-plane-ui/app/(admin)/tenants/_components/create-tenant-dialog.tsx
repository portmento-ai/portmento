"use client";

import { useState } from "react";
import { useFormik } from "formik";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { createTenantSchema, type CreateTenantInput } from "@/lib/validators/tenant";
import { createTenant } from "@/lib/actions/tenants";
import { makeFormikValidate } from "@/lib/formik";
import { slugify } from "@/lib/utils";

export function CreateTenantDialog() {
  const [open, setOpen] = useState(false);

  const form = useFormik<CreateTenantInput>({
    initialValues: {
      name: "",
      slug: "",
      isActive: true,
    },
    validate: makeFormikValidate(createTenantSchema),
    onSubmit: async (values, helpers) => {
      const result = await createTenant(values);
      if (result.success) {
        toast.success("Tenant created successfully");
        setOpen(false);
        helpers.resetForm();
      } else {
        toast.error(result.error);
      }
    },
  });

  // Auto-generate slug from name
  const handleNameChange = (value: string) => {
    const previousName = form.values.name;
    const currentSlug = form.values.slug;
    form.setFieldValue("name", value);
    // Only auto-generate if slug is empty or was auto-generated
    if (!currentSlug || currentSlug === slugify(previousName)) {
      form.setFieldValue("slug", slugify(value));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Tenant
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Tenant</DialogTitle>
          <DialogDescription>
            Add a new tenant to the platform.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit} className="space-y-4">
            <FormField
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Acme Corp"
                      {...field}
                      onChange={(e) => handleNameChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug</FormLabel>
                  <FormControl>
                    <Input placeholder="acme-corp" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(checked) =>
                        form.setFieldValue("isActive", checked === true)
                      }
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Active</FormLabel>
                  </div>
                </FormItem>
              )}
            />
            <DialogFooter>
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
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

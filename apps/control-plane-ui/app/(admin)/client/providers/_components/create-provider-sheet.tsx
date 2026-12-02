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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { createAuthProviderSchema, type CreateAuthProviderInput } from "@/lib/validators/auth-provider";
import { createAuthProvider } from "@/lib/actions/auth-providers";
import { makeFormikValidate } from "@/lib/formik";

const ALG_OPTIONS = ["RS256", "RS384", "RS512", "ES256", "ES384", "ES512", "HS256"];

export function CreateProviderSheet() {
  const [open, setOpen] = useState(false);

  const form = useFormik<CreateAuthProviderInput>({
    initialValues: {
      name: "",
      provider_type: "oidc",
      issuer_url: "",
      jwks_url: "",
      audience: "",
      authorized_algs: ["RS256"],
      subject_claim: "sub",
      email_claim: "email",
      name_claim: "name",
      tenant_claim: "",
      tenant_claim_value: "",
      is_active: true,
    },
    validate: makeFormikValidate(createAuthProviderSchema),
    onSubmit: async (values, helpers) => {
      const result = await createAuthProvider(values);
      if (result.success) {
        toast.success("Auth provider created successfully");
        setOpen(false);
        helpers.resetForm();
      } else {
        toast.error(result.error);
      }
    },
  });

  const tenantClaim = form.values.tenant_claim;

  const toggleAlg = (alg: string) => {
    const current = form.values.authorized_algs;
    if (current.includes(alg)) {
      form.setFieldValue("authorized_algs", current.filter((a) => a !== alg));
    } else {
      form.setFieldValue("authorized_algs", [...current, alg]);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Provider
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[580px] sm:max-w-[580px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create Auth Provider</SheetTitle>
          <SheetDescription>
            Configure a JWT/OIDC authentication provider.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit} className="space-y-6 py-6">
            {/* Basic */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Basic Info</h3>
              <FormField
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="My Auth Provider" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="provider_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Provider Type</FormLabel>
                    <Select
                      onValueChange={(v) => form.setFieldValue("provider_type", v)}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="oidc">OIDC</SelectItem>
                        <SelectItem value="jwt_static">JWT Static</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <FormLabel>Active</FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={(v) => form.setFieldValue("is_active", v)}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* Endpoints */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Endpoints</h3>
              <FormField
                name="issuer_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Issuer URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://accounts.example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="jwks_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>JWKS URL (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="https://accounts.example.com/.well-known/jwks.json" {...field} />
                    </FormControl>
                    <FormDescription>Overrides OIDC discovery if set</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="audience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Audience (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="api.example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* Algorithms */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Authorized Algorithms</h3>
              <div className="grid grid-cols-2 gap-2">
                {ALG_OPTIONS.map((alg) => (
                  <div key={alg} className="flex items-center space-x-2">
                    <Checkbox
                      id={`alg-${alg}`}
                      checked={form.values.authorized_algs.includes(alg)}
                      onCheckedChange={() => toggleAlg(alg)}
                    />
                    <label
                      htmlFor={`alg-${alg}`}
                      className="text-sm font-mono cursor-pointer"
                    >
                      {alg}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Claims */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Claims Mapping</h3>
              <FormField
                name="subject_claim"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject Claim</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="email_claim"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Claim</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="name_claim"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name Claim</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="tenant_claim"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tenant Claim (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="tenant_id" {...field} />
                    </FormControl>
                    <FormDescription>
                      Token claim used to identify the tenant
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {tenantClaim && (
                <FormField
                  name="tenant_claim_value"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tenant Claim Value</FormLabel>
                      <FormControl>
                        <Input placeholder="my-tenant" {...field} />
                      </FormControl>
                      <FormDescription>
                        Expected value of the tenant claim
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <SheetFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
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

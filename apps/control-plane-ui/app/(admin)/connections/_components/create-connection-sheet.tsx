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
import { createConnectionSchema, type CreateConnectionInput } from "@/lib/validators/connection";
import { createConnection } from "@/lib/actions/connections";
import { makeFormikValidate } from "@/lib/formik";

const defaultHeadersExample = `{
  "X-Custom-Header": "value"
}`;

const configExample = `{
  "key": "value"
}`;

export function CreateConnectionSheet() {
  const [open, setOpen] = useState(false);

  const form = useFormik<CreateConnectionInput>({
    initialValues: {
      name: "",
      connectionType: "http",
      isActive: true,
      baseUrl: "",
      authMode: "none",
      authHeaderName: "Authorization",
      authPrefix: "Bearer",
      defaultTimeoutMs: 5000,
      defaultHeaders: "",
      config: "",
    },
    validate: makeFormikValidate(createConnectionSchema),
    onSubmit: async (values, helpers) => {
      const result = await createConnection(values);
      if (result.success) {
        toast.success("Connection created successfully");
        setOpen(false);
        helpers.resetForm();
      } else {
        toast.error(result.error);
      }
    },
  });

  const connectionType = form.values.connectionType;
  const authMode = form.values.authMode;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Connection
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[540px] sm:max-w-[540px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create Connection</SheetTitle>
          <SheetDescription>
            Add a new integration connection.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit} className="space-y-6 py-6">
            {/* Basic Info Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Basic Info</h3>
              <FormField
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="My API Connection" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="connectionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Connection Type</FormLabel>
                    <Select
                      onValueChange={(value) =>
                        form.setFieldValue("connectionType", value)
                      }
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="http">HTTP</SelectItem>
                        <SelectItem value="mcp">MCP</SelectItem>
                        <SelectItem value="sql">SQL</SelectItem>
                      </SelectContent>
                    </Select>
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
                        Enable this connection for use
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
            </div>

            <Separator />

            {/* HTTP Section */}
            {connectionType === "http" && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">HTTP Settings</h3>
                <FormField
                  name="baseUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Base URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://api.example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="authMode"
                  render={({ field }) => (
                    <FormItem>
                    <FormLabel>Auth Mode</FormLabel>
                    <Select
                        onValueChange={(value) =>
                          form.setFieldValue("authMode", value)
                        }
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select auth mode" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          <SelectItem value="passthrough_bearer">
                            Passthrough Bearer
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {authMode !== "none" && (
                  <>
                    <FormField
                      name="authHeaderName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Auth Header Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Authorization" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      name="authPrefix"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Auth Prefix</FormLabel>
                          <FormControl>
                            <Input placeholder="Bearer" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}
                <FormField
                  name="defaultTimeoutMs"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Default Timeout (ms)</FormLabel>
                      <FormControl>
                      <Input
                        type="number"
                        value={field.value ?? ""}
                        name={field.name}
                        onBlur={field.onBlur}
                        onChange={(event) =>
                          form.setFieldValue(
                            "defaultTimeoutMs",
                            event.target.value === ""
                              ? ""
                              : Number(event.target.value)
                          )
                        }
                      />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="defaultHeaders"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Default Headers (JSON)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={defaultHeadersExample}
                          className="font-mono text-sm"
                          rows={4}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* MCP Section */}
            {connectionType === "mcp" && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">MCP Settings</h3>
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    MCP connections are not yet executable. Configuration is for
                    reference only.
                  </AlertDescription>
                </Alert>
                <FormField
                  name="config"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Config (JSON)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={configExample}
                          className="font-mono text-sm"
                          rows={6}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* SQL Section */}
            {connectionType === "sql" && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">SQL Settings</h3>
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    SQL connections are not yet executable. Configuration is for
                    reference only.
                  </AlertDescription>
                </Alert>
                <FormField
                  name="config"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Config (JSON)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={configExample}
                          className="font-mono text-sm"
                          rows={6}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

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

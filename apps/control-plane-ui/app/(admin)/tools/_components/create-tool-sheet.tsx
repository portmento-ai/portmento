"use client";

import { useState, useEffect } from "react";
import { useFormik } from "formik";
import { toast } from "sonner";
import { Plus, ChevronDown, X } from "lucide-react";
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { createToolSchema, type CreateToolInput } from "@/lib/validators/tool";
import { createTool } from "@/lib/actions/tools";
import { createBinding, getConnectionsForBinding } from "@/lib/actions/bindings";
import type { CreateBindingInput } from "@/lib/validators/binding";
import { makeFormikValidate } from "@/lib/formik";

type Connection = Awaited<ReturnType<typeof getConnectionsForBinding>>[number];

type QueryParam = {
  name: string;
  type: string;
  description: string;
  required: boolean;
};

const defaultInputSchema = `{
  "type": "object",
  "properties": {
    "param1": {
      "type": "string",
      "description": "Description of param1"
    }
  },
  "required": ["param1"]
}`;

function extractPathParams(path: string): string[] {
  return [...path.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
}

function generateInputSchema(
  pathParams: string[],
  pathParamMeta: Record<string, { type: string; description: string }>,
  queryParams: QueryParam[]
): string {
  const properties: Record<string, object> = {};
  const required: string[] = [];

  for (const p of pathParams) {
    const meta = pathParamMeta[p] || {};
    properties[p] = {
      type: meta.type || "string",
      ...(meta.description ? { description: meta.description } : {}),
    };
    required.push(p);
  }

  for (const qp of queryParams) {
    if (!qp.name.trim()) continue;
    properties[qp.name] = {
      type: qp.type,
      ...(qp.description ? { description: qp.description } : {}),
    };
    if (qp.required) required.push(qp.name);
  }

  return JSON.stringify(
    { type: "object", properties, ...(required.length ? { required } : {}) },
    null,
    2
  );
}

export function CreateToolSheet() {
  const [open, setOpen] = useState(false);
  const [outputSchemaOpen, setOutputSchemaOpen] = useState(false);

  // Binding state
  const [bindingOpen, setBindingOpen] = useState(false);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);
  const [bindingMethod, setBindingMethod] = useState("GET");
  const [bindingPath, setBindingPath] = useState("");
  const [pathParamMeta, setPathParamMeta] = useState<
    Record<string, { type: string; description: string }>
  >({});
  const [queryParams, setQueryParams] = useState<QueryParam[]>([]);
  const [bindingTimeout, setBindingTimeout] = useState<number | undefined>();
  const [bindingActive, setBindingActive] = useState(true);

  const form = useFormik<CreateToolInput>({
    initialValues: {
      name: "",
      displayName: "",
      description: "",
      categories: "",
      effect: "read",
      confirmationPolicy: "high_risk",
      isActive: true,
      inputSchema: defaultInputSchema,
      outputSchema: "",
    },
    validate: makeFormikValidate(createToolSchema),
    onSubmit: async (values, helpers) => {
      const result = await createTool(values);
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      if (bindingOpen && selectedConnection) {
        const br = await createBinding({
          toolDefinitionId: result.data.id,
          integrationConnectionId: selectedConnection.id,
          httpMethod: (bindingMethod || undefined) as CreateBindingInput["httpMethod"],
          pathTemplate: bindingPath || undefined,
          timeoutMs: bindingTimeout,
          isActive: bindingActive,
        });
        if (!br.success) {
          toast.warning(`Tool created but binding failed: ${br.error}`);
        } else {
          toast.success("Tool and binding created");
        }
      } else {
        toast.success("Tool created successfully");
      }

      setOpen(false);
      helpers.resetForm();
      resetBindingState();
    },
  });

  function resetBindingState() {
    setBindingOpen(false);
    setSelectedConnection(null);
    setBindingMethod("GET");
    setBindingPath("");
    setPathParamMeta({});
    setQueryParams([]);
    setBindingTimeout(undefined);
    setBindingActive(true);
  }

  // Load connections when sheet opens
  useEffect(() => {
    if (open) {
      getConnectionsForBinding().then(setConnections);
    }
  }, [open]);

  const isBindingHTTP =
    bindingOpen && selectedConnection?.connectionType === "http";
  const pathParams = extractPathParams(bindingPath);

  // Auto-generate input schema when binding is HTTP + GET
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!isBindingHTTP) return;
    form.setFieldValue(
      "inputSchema",
      generateInputSchema(pathParams, pathParamMeta, queryParams)
    );
  }, [isBindingHTTP, bindingPath, pathParamMeta, queryParams]);

  function handlePathChange(newPath: string) {
    setBindingPath(newPath);
    const newParams = extractPathParams(newPath);
    setPathParamMeta((prev) => {
      const next: Record<string, { type: string; description: string }> = {};
      for (const p of newParams) next[p] = prev[p] || { type: "string", description: "" };
      return next;
    });
  }

  function updatePathParamMeta(
    param: string,
    key: "type" | "description",
    value: string
  ) {
    setPathParamMeta((prev) => ({
      ...prev,
      [param]: { ...prev[param], [key]: value },
    }));
  }

  function addQueryParam() {
    setQueryParams((prev) => [
      ...prev,
      { name: "", type: "string", description: "", required: false },
    ]);
  }

  function updateQueryParam(
    index: number,
    key: keyof QueryParam,
    value: string | boolean
  ) {
    setQueryParams((prev) =>
      prev.map((qp, i) => (i === index ? { ...qp, [key]: value } : qp))
    );
  }

  function removeQueryParam(index: number) {
    setQueryParams((prev) => prev.filter((_, i) => i !== index));
  }

  const schemaReadOnly = isBindingHTTP && bindingMethod === "GET";
  const effect = form.values.effect;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Tool
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create Tool</SheetTitle>
          <SheetDescription>
            Define a new tool for agents to use.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit} className="space-y-6 py-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Basic Info</h3>
              <FormField
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="get_user_profile"
                        className="font-mono"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Lowercase letters, numbers, and underscores only
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="displayName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Display Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Get User Profile" {...field} />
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
                        placeholder="Retrieves the profile information for a user..."
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="categories"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categories</FormLabel>
                    <FormControl>
                      <Input placeholder="user, profile, read" {...field} />
                    </FormControl>
                    <FormDescription>Comma-separated list</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* Behavior */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Behavior</h3>
              <FormField
                name="effect"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Effect</FormLabel>
                    <Select
                      onValueChange={(value) =>
                        form.setFieldValue("effect", value)
                      }
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select effect (optional)" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="read">Read</SelectItem>
                        <SelectItem value="write">Write</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {effect === "write" && (
                <FormField
                  name="confirmationPolicy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirmation Policy</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Requires user confirmation before execution"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Active</FormLabel>
                      <FormDescription>
                        Enable this tool for use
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

            {/* Schema */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Schema</h3>
              <FormField
                name="inputSchema"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Input Schema (JSON)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={defaultInputSchema}
                        className={`font-mono text-sm ${
                          schemaReadOnly ? "bg-muted cursor-not-allowed" : ""
                        }`}
                        rows={10}
                        readOnly={schemaReadOnly}
                        {...field}
                      />
                    </FormControl>
                    {schemaReadOnly && (
                      <FormDescription>
                        Auto-generated from path and query parameters
                      </FormDescription>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Collapsible
                open={outputSchemaOpen}
                onOpenChange={setOutputSchemaOpen}
              >
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        outputSchemaOpen ? "rotate-180" : ""
                      }`}
                    />
                    Output Schema (Optional)
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-2">
                  <FormField
                    name="outputSchema"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder='{"type": "object", "properties": {...}}'
                            className="font-mono text-sm"
                            rows={8}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CollapsibleContent>
              </Collapsible>
            </div>

            <Separator />

            {/* API Binding */}
            <Collapsible open={bindingOpen} onOpenChange={setBindingOpen}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 -ml-2">
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      bindingOpen ? "rotate-180" : ""
                    }`}
                  />
                  API Binding (Optional)
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-4 pt-3">
                {/* Connection Select */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Integration Connection</label>
                  <Select
                    value={selectedConnection?.id.toString() ?? ""}
                    onValueChange={(val) => {
                      const conn = connections.find(
                        (c) => c.id.toString() === val
                      );
                      setSelectedConnection(conn ?? null);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a connection" />
                    </SelectTrigger>
                    <SelectContent>
                      {connections.map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          {c.name}
                          <span className="ml-2 text-xs text-muted-foreground">
                            ({c.connectionType})
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedConnection?.connectionType === "http" && (
                  <>
                    {/* HTTP Method */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Method</label>
                      <Select
                        value={bindingMethod}
                        onValueChange={setBindingMethod}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="GET">GET</SelectItem>
                          <SelectItem value="POST">POST</SelectItem>
                          <SelectItem value="PUT">PUT</SelectItem>
                          <SelectItem value="PATCH">PATCH</SelectItem>
                          <SelectItem value="DELETE">DELETE</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Path Template */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Path Template</label>
                      <Input
                        value={bindingPath}
                        onChange={(e) => handlePathChange(e.target.value)}
                        placeholder="/users/{userId}/profile"
                        className="font-mono"
                      />
                      <p className="text-sm text-muted-foreground">
                        Use {"{paramName}"} for path parameters
                      </p>
                    </div>

                    {/* Path Params (auto-extracted) */}
                    {pathParams.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Path Parameters
                        </p>
                        {pathParams.map((p) => (
                          <div
                            key={p}
                            className="grid grid-cols-[80px_120px_1fr] gap-2 items-center"
                          >
                            <code className="text-sm font-mono bg-muted px-1.5 py-0.5 rounded">
                              {p}
                            </code>
                            <Select
                              value={pathParamMeta[p]?.type || "string"}
                              onValueChange={(t) =>
                                updatePathParamMeta(p, "type", t)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="string">string</SelectItem>
                                <SelectItem value="number">number</SelectItem>
                                <SelectItem value="integer">integer</SelectItem>
                                <SelectItem value="boolean">boolean</SelectItem>
                              </SelectContent>
                            </Select>
                            <Input
                              placeholder="Description (optional)"
                              value={pathParamMeta[p]?.description || ""}
                              onChange={(e) =>
                                updatePathParamMeta(
                                  p,
                                  "description",
                                  e.target.value
                                )
                              }
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Query Params */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Query Parameters
                        </p>
                        <Button
                          size="sm"
                          variant="ghost"
                          type="button"
                          onClick={addQueryParam}
                          className="h-7 text-xs"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add
                        </Button>
                      </div>
                      {queryParams.map((qp, i) => (
                        <div
                          key={i}
                          className="grid grid-cols-[1fr_100px_1fr_auto_auto] gap-2 items-center"
                        >
                          <Input
                            placeholder="name"
                            value={qp.name}
                            onChange={(e) =>
                              updateQueryParam(i, "name", e.target.value)
                            }
                          />
                          <Select
                            value={qp.type}
                            onValueChange={(v) =>
                              updateQueryParam(i, "type", v)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="string">string</SelectItem>
                              <SelectItem value="number">number</SelectItem>
                              <SelectItem value="integer">integer</SelectItem>
                              <SelectItem value="boolean">boolean</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            placeholder="description"
                            value={qp.description}
                            onChange={(e) =>
                              updateQueryParam(i, "description", e.target.value)
                            }
                          />
                          <Switch
                            checked={qp.required}
                            onCheckedChange={(v) =>
                              updateQueryParam(i, "required", v)
                            }
                            title="Required"
                          />
                          <Button
                            size="icon"
                            variant="ghost"
                            type="button"
                            onClick={() => removeQueryParam(i)}
                            className="h-8 w-8"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    {/* Timeout */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Timeout (ms)</label>
                      <Input
                        type="number"
                        placeholder="Optional override"
                        value={bindingTimeout ?? ""}
                        onChange={(e) =>
                          setBindingTimeout(
                            e.target.value
                              ? Number(e.target.value)
                              : undefined
                          )
                        }
                      />
                    </div>

                    {/* Active binding toggle */}
                    <div className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="text-sm font-medium">Activate binding</p>
                        <p className="text-xs text-muted-foreground">
                          Deactivates other bindings for this tool
                        </p>
                      </div>
                      <Switch
                        checked={bindingActive}
                        onCheckedChange={setBindingActive}
                      />
                    </div>
                  </>
                )}

                {selectedConnection &&
                  selectedConnection.connectionType !== "http" && (
                    <p className="text-sm text-muted-foreground">
                      Only HTTP connections support inline binding configuration
                      here. Use the Bindings page for MCP/SQL.
                    </p>
                  )}
              </CollapsibleContent>
            </Collapsible>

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

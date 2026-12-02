"use client";

import { useState, useEffect } from "react";
import { useFormik } from "formik";
import { toast } from "sonner";
import { Plus, AlertTriangle } from "lucide-react";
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
import { Card, CardContent } from "@/components/ui/card";
import { ConnectionTypeBadge } from "@/components/shared/status-badge";
import { createBindingSchema, type CreateBindingInput } from "@/lib/validators/binding";
import { createBinding, getToolsForBinding, getConnectionsForBinding } from "@/lib/actions/bindings";
import { makeFormikValidate } from "@/lib/formik";

type Tool = {
  id: number;
  name: string;
  displayName: string;
  description: string;
  inputSchema: unknown;
};

type Connection = {
  id: number;
  name: string;
  connectionType: string;
  baseUrl: string | null;
};

export function CreateBindingSheet() {
  const [open, setOpen] = useState(false);
  const [tools, setTools] = useState<Tool[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);

  const form = useFormik<CreateBindingInput>({
    initialValues: {
      toolDefinitionId: 0,
      integrationConnectionId: 0,
      isActive: true,
      httpMethod: "GET",
      pathTemplate: "",
      timeoutMs: undefined,
      mcpToolName: "",
      sqlQuery: "",
    },
    validate: makeFormikValidate(createBindingSchema),
    onSubmit: async (values, helpers) => {
      const result = await createBinding(values);
      if (result.success) {
        toast.success("Binding created successfully");
        setOpen(false);
        helpers.resetForm();
        setSelectedTool(null);
        setSelectedConnection(null);
      } else {
        toast.error(result.error);
      }
    },
  });

  useEffect(() => {
    if (open) {
      Promise.all([getToolsForBinding(), getConnectionsForBinding()]).then(
        ([toolsData, connectionsData]) => {
          setTools(toolsData);
          setConnections(connectionsData);
        }
      );
    }
  }, [open]);

  const handleToolChange = (toolId: string) => {
    const id = parseInt(toolId, 10);
    form.setFieldValue("toolDefinitionId", id);
    const tool = tools.find((t) => t.id === id);
    setSelectedTool(tool || null);
  };

  const handleConnectionChange = (connectionId: string) => {
    const id = parseInt(connectionId, 10);
    form.setFieldValue("integrationConnectionId", id);
    const connection = connections.find((c) => c.id === id);
    setSelectedConnection(connection || null);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Binding
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Create Binding</SheetTitle>
          <SheetDescription>
            Connect a tool to an integration.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit} className="space-y-6 py-6">
            {/* Tool Selection */}
            <FormField
              name="toolDefinitionId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tool Definition</FormLabel>
                  <Select
                    onValueChange={handleToolChange}
                    value={field.value ? field.value.toString() : ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a tool" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {tools.map((tool) => (
                        <SelectItem key={tool.id} value={tool.id.toString()}>
                          {tool.displayName} ({tool.name})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedTool && (
              <Card>
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <code className="text-sm font-medium">{selectedTool.name}</code>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {selectedTool.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Connection Selection */}
            <FormField
              name="integrationConnectionId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Integration Connection</FormLabel>
                  <Select
                    onValueChange={handleConnectionChange}
                    value={field.value ? field.value.toString() : ""}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a connection" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {connections.map((conn) => (
                        <SelectItem key={conn.id} value={conn.id.toString()}>
                          <div className="flex items-center gap-2">
                            {conn.name}
                            <ConnectionTypeBadge
                              type={conn.connectionType as "http" | "mcp" | "sql"}
                            />
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedConnection && (
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2">
                    <ConnectionTypeBadge
                      type={selectedConnection.connectionType as "http" | "mcp" | "sql"}
                    />
                    {selectedConnection.baseUrl && (
                      <code className="text-sm text-muted-foreground">
                        {selectedConnection.baseUrl}
                      </code>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <FormField
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel>Active</FormLabel>
                    <FormDescription>
                      Enable this binding (will deactivate other bindings for this tool)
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

            <Separator />

            {/* Connection Type Specific Fields */}
            {selectedConnection?.connectionType === "http" && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">HTTP Settings</h3>
                <FormField
                  name="httpMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>HTTP Method</FormLabel>
                      <Select
                        onValueChange={(value) =>
                          form.setFieldValue("httpMethod", value)
                        }
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="GET">GET</SelectItem>
                          <SelectItem value="POST">POST</SelectItem>
                          <SelectItem value="PUT">PUT</SelectItem>
                          <SelectItem value="PATCH">PATCH</SelectItem>
                          <SelectItem value="DELETE">DELETE</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="pathTemplate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Path Template</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="/users/{userId}/profile"
                          className="font-mono"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Use {"{paramName}"} for path parameters
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="timeoutMs"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Timeout (ms)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="5000"
                          value={field.value ?? ""}
                          name={field.name}
                          onBlur={field.onBlur}
                          onChange={(event) =>
                            form.setFieldValue(
                              "timeoutMs",
                              event.target.value === ""
                                ? undefined
                                : Number(event.target.value)
                            )
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        Override default timeout (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {selectedConnection?.connectionType === "mcp" && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">MCP Settings</h3>
                <FormField
                  name="mcpToolName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>MCP Tool Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="tool_name"
                          className="font-mono"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {selectedConnection?.connectionType === "sql" && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">SQL Settings</h3>
                <FormField
                  name="sqlQuery"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SQL Query</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="SELECT * FROM users WHERE id = :userId"
                          className="font-mono text-sm"
                          rows={6}
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Use :paramName for query parameters
                      </FormDescription>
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

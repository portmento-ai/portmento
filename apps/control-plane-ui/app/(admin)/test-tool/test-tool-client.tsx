"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Play, Loader2 } from "lucide-react";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { StatusBadge, ConnectionTypeBadge } from "@/components/shared/status-badge";
import { JsonViewer } from "@/components/shared/json-viewer";
import { getToolsForTest, getBindingForTest, runTool } from "@/lib/actions/test-tool";
import { AlertCircle } from "lucide-react";

type Tool = Awaited<ReturnType<typeof getToolsForTest>>[number];

interface RunResult {
  runId: number;
  status: string;
  latencyMs: number | null;
  responsePayload: unknown;
  errorCode: string | null;
  errorMessage: string | null;
  requestPayload: unknown;
}

function generateInputSkeleton(schema: unknown): string {
  if (!schema || typeof schema !== "object") {
    return "{}";
  }

  const s = schema as Record<string, unknown>;
  if (s.type !== "object" || !s.properties) {
    return "{}";
  }

  const props = s.properties as Record<string, { type?: string; description?: string }>;
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(props)) {
    if (value.type === "string") {
      result[key] = "";
    } else if (value.type === "number" || value.type === "integer") {
      result[key] = 0;
    } else if (value.type === "boolean") {
      result[key] = false;
    } else if (value.type === "array") {
      result[key] = [];
    } else if (value.type === "object") {
      result[key] = {};
    } else {
      result[key] = null;
    }
  }

  return JSON.stringify(result, null, 2);
}

export default function TestToolPage() {
  const searchParams = useSearchParams();
  const bindingIdParam = searchParams.get("binding");

  const [tools, setTools] = useState<Tool[]>([]);
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);
  const [inputJson, setInputJson] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);

  useEffect(() => {
    getToolsForTest().then(setTools);
  }, []);

  useEffect(() => {
    if (bindingIdParam) {
      getBindingForTest(bindingIdParam).then((binding) => {
        if (binding?.tool) {
          const toolData: Tool = {
            ...binding.tool,
            bindings: [
              {
                nano_id: binding.nano_id,
                connection: binding.connection,
              },
            ],
          };
          setSelectedTool(toolData);
          setInputJson(generateInputSkeleton(binding.tool.inputSchema));
        }
      });
    }
  }, [bindingIdParam]);

  const handleToolChange = (toolId: string) => {
    const id = parseInt(toolId, 10);
    const tool = tools.find((t) => t.id === id);
    if (tool) {
      setSelectedTool(tool);
      setInputJson(generateInputSkeleton(tool.inputSchema));
      setResult(null);
    }
  };

  const handleRunTool = async () => {
    if (!selectedTool) return;

    let payload: unknown;
    try {
      payload = JSON.parse(inputJson);
    } catch {
      toast.error("Invalid JSON input");
      return;
    }

    setRunning(true);
    setResult(null);

    const response = await runTool(selectedTool.id, payload);

    if (response.success) {
      setResult({
        ...response.data,
        requestPayload: payload,
      });
      if (response.data.status === "succeeded") {
        toast.success("Tool executed successfully");
      } else if (response.data.status === "failed") {
        toast.error("Tool execution failed");
      } else {
        toast.warning("Tool execution was blocked");
      }
    } else {
      toast.error(response.error);
    }

    setRunning(false);
  };

  return (
    <PageContainer>
      <PageHeader
        title="Test Tool"
        description="Execute tools and view results"
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Left Panel - Tool Selection & Input */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Select Tool</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                value={selectedTool?.id?.toString() || ""}
                onValueChange={handleToolChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a tool to test" />
                </SelectTrigger>
                <SelectContent>
                  {tools.map((tool) => (
                    <SelectItem key={tool.id} value={tool.id.toString()}>
                      <div className="flex items-center gap-2">
                        {tool.displayName}
                        {tool.bindings.length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            bound
                          </Badge>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedTool && (
                <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <code className="font-mono font-medium">
                      {selectedTool.name}
                    </code>
                    {selectedTool.bindings.length > 0 && (
                      <ConnectionTypeBadge
                        type={
                          selectedTool.bindings[0].connection
                            .connectionType as "http" | "mcp" | "sql"
                        }
                      />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {selectedTool.description}
                  </p>
                  {selectedTool.bindings.length === 0 && (
                    <Alert variant="destructive" className="mt-2">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        No active binding. Results will be simulated.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Input JSON</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={inputJson}
                onChange={(e) => setInputJson(e.target.value)}
                className="font-mono text-sm"
                rows={12}
                placeholder='{"param1": "value1"}'
                disabled={!selectedTool}
              />
              <Button
                onClick={handleRunTool}
                disabled={!selectedTool || running}
                className="w-full"
              >
                {running ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Run Tool
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {selectedTool && (
            <Card>
              <CardHeader>
                <CardTitle>Input Schema</CardTitle>
              </CardHeader>
              <CardContent>
                <JsonViewer
                  data={selectedTool.inputSchema}
                  maxHeight="200px"
                />
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Panel - Results */}
        <div>
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Results</CardTitle>
            </CardHeader>
            <CardContent>
              {!result ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="text-muted-foreground">
                    Run a tool to see results here
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Badge variant="outline" className="font-mono">
                      Run #{result.runId}
                    </Badge>
                    <StatusBadge
                      status={
                        result.status as
                          | "started"
                          | "succeeded"
                          | "failed"
                          | "blocked"
                      }
                      showIcon
                    />
                    {result.latencyMs && (
                      <span className="text-sm text-muted-foreground">
                        {result.latencyMs}ms
                      </span>
                    )}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Request</h4>
                    <JsonViewer
                      data={result.requestPayload}
                      maxHeight="150px"
                    />
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Response</h4>
                    <JsonViewer
                      data={result.responsePayload}
                      maxHeight="200px"
                    />
                  </div>

                  {result.status === "failed" && result.errorMessage && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>{result.errorCode || "Error"}</AlertTitle>
                      <AlertDescription>{result.errorMessage}</AlertDescription>
                    </Alert>
                  )}

                  {result.status === "blocked" && result.errorMessage && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Blocked</AlertTitle>
                      <AlertDescription>{result.errorMessage}</AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}

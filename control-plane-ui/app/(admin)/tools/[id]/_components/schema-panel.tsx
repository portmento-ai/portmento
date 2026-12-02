"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { updateToolSchemas } from "@/lib/actions/tools";

interface SchemaPanelProps {
  toolNanoId: string;
  upstreamSchema: unknown;
  outputSchema: unknown;
  mappingSchema: unknown;
}

function toJsonString(value: unknown): string {
  if (value === null || value === undefined) return "";
  return JSON.stringify(value, null, 2);
}

export function SchemaPanel({
  toolNanoId,
  upstreamSchema,
  outputSchema,
  mappingSchema,
}: SchemaPanelProps) {
  const [activeTab, setActiveTab] = useState("upstream");
  const [upstreamText, setUpstreamText] = useState(toJsonString(upstreamSchema));
  const [outputText, setOutputText] = useState(toJsonString(outputSchema));
  const [mappingText, setMappingText] = useState(toJsonString(mappingSchema));
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      let parsedUpstream: object | null = null;
      let parsedOutput: object | null = null;
      let parsedMapping: object | null = null;

      if (upstreamText.trim()) {
        try {
          parsedUpstream = JSON.parse(upstreamText);
        } catch {
          toast.error("Invalid JSON in Upstream Schema");
          return;
        }
      }
      if (outputText.trim()) {
        try {
          parsedOutput = JSON.parse(outputText);
        } catch {
          toast.error("Invalid JSON in Output Schema");
          return;
        }
      }
      if (mappingText.trim()) {
        try {
          parsedMapping = JSON.parse(mappingText);
        } catch {
          toast.error("Invalid JSON in Mapping");
          return;
        }
      }

      const result = await updateToolSchemas(toolNanoId, {
        upstreamSchema: parsedUpstream,
        outputSchema: parsedOutput,
        mappingSchema: parsedMapping,
      });

      if (result.success) {
        toast.success("Schemas saved");
      } else {
        toast.error(result.error);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleGenerateMapping() {
    setGenerating(true);
    try {
      let parsedUpstream: object | null = null;
      let parsedOutput: object | null = null;

      if (!upstreamText.trim() || !outputText.trim()) {
        toast.error("Fill in Upstream Schema and Output Schema before generating");
        return;
      }

      try {
        parsedUpstream = JSON.parse(upstreamText);
      } catch {
        toast.error("Invalid JSON in Upstream Schema");
        return;
      }
      try {
        parsedOutput = JSON.parse(outputText);
      } catch {
        toast.error("Invalid JSON in Output Schema");
        return;
      }

      const res = await fetch("/api/tools/generate-mapping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upstreamSchema: parsedUpstream, outputSchema: parsedOutput }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to generate mapping");
        return;
      }

      setMappingText(JSON.stringify(data.mapping, null, 2));
      toast.success("Mapping generated — review and save");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schemas</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="upstream">Upstream Schema</TabsTrigger>
            <TabsTrigger value="output">Output Schema</TabsTrigger>
            <TabsTrigger value="mapping">Mapping</TabsTrigger>
          </TabsList>

          <TabsContent value="upstream" className="mt-3">
            <Textarea
              className="font-mono text-sm"
              rows={12}
              placeholder='{"type": "object", "properties": {...}}'
              value={upstreamText}
              onChange={(e) => setUpstreamText(e.target.value)}
            />
          </TabsContent>

          <TabsContent value="output" className="mt-3">
            <Textarea
              className="font-mono text-sm"
              rows={12}
              placeholder='{"type": "object", "properties": {...}}'
              value={outputText}
              onChange={(e) => setOutputText(e.target.value)}
            />
          </TabsContent>

          <TabsContent value="mapping" className="mt-3">
            <Textarea
              className="font-mono text-sm"
              rows={12}
              placeholder='{"outputField": "data.nested.field"}'
              value={mappingText}
              onChange={(e) => setMappingText(e.target.value)}
            />
          </TabsContent>
        </Tabs>

        <div className="flex items-center gap-2">
          {activeTab === "mapping" && (
            <Button
              variant="outline"
              onClick={handleGenerateMapping}
              disabled={generating || saving}
            >
              {generating ? "Generating..." : "AI Generate"}
            </Button>
          )}
          <Button onClick={handleSave} disabled={saving || generating}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

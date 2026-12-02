"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Pencil, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { JsonViewer } from "@/components/shared/json-viewer";
import { updateTool } from "@/lib/actions/tools";

function toJsonString(value: unknown): string {
  if (value === null || value === undefined) return "";
  return JSON.stringify(value, null, 2);
}

interface InputSchemaEditorProps {
  toolNanoId: string;
  inputSchema: unknown;
}

export function InputSchemaEditor({ toolNanoId, inputSchema }: InputSchemaEditorProps) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(toJsonString(inputSchema));
  const [saving, setSaving] = useState(false);

  function handleCancel() {
    setText(toJsonString(inputSchema));
    setEditing(false);
  }

  async function handleSave() {
    if (!text.trim()) {
      toast.error("Input schema cannot be empty");
      return;
    }

    try {
      JSON.parse(text);
    } catch {
      toast.error("Invalid JSON");
      return;
    }

    setSaving(true);
    try {
      const result = await updateTool(toolNanoId, { inputSchema: text });
      if (result.success) {
        toast.success("Input schema saved");
        setEditing(false);
      } else {
        toast.error(result.error);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle>Input Schema</CardTitle>
        {editing ? (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={handleCancel} disabled={saving}>
              <X className="h-3.5 w-3.5 mr-1" />
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground"
            onClick={() => setEditing(true)}
          >
            <Pencil className="h-3.5 w-3.5 mr-1" />
            Edit
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {editing ? (
          <Textarea
            className="font-mono text-sm"
            rows={16}
            placeholder='{"type": "object", "properties": {...}}'
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
          />
        ) : (
          <JsonViewer data={inputSchema} maxHeight="400px" />
        )}
      </CardContent>
    </Card>
  );
}

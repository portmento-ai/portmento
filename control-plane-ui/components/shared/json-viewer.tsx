"use client";

import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/hooks/use-copy";

interface JsonViewerProps {
  data: unknown;
  maxHeight?: string;
  className?: string;
}

export function JsonViewer({
  data,
  maxHeight = "300px",
  className,
}: JsonViewerProps) {
  const { copied, copy } = useCopy();
  const formattedJson = JSON.stringify(data, null, 2);

  return (
    <div className={cn("relative rounded-md border bg-muted/50", className)}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 z-10 h-8 w-8"
        onClick={(e) => {
          e.stopPropagation();
          copy(formattedJson);
        }}
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </Button>
      <div
        className="overflow-y-auto p-4 pr-10"
        style={{ maxHeight }}
      >
        <pre className="font-mono text-sm whitespace-pre-wrap break-all">
          <code>{formattedJson}</code>
        </pre>
      </div>
    </div>
  );
}

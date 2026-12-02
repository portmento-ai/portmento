"use client";

import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/hooks/use-copy";
import { cn } from "@/lib/utils";

export function ToolResult({
  content,
  isError,
}: {
  content: string;
  isError: boolean;
}) {
  const { copied, copy } = useCopy();

  return (
    <div className="relative rounded-md border bg-muted/30">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 z-10 h-6 w-6"
        onClick={(e) => {
          e.stopPropagation();
          copy(content);
        }}
      >
        {copied ? (
          <Check className="h-3 w-3 text-green-500" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </Button>
      <pre
        className={cn(
          "overflow-y-auto p-2 pr-8 font-mono text-xs whitespace-pre-wrap break-all",
          isError ? "text-red-600" : ""
        )}
        style={{ maxHeight: "200px" }}
      >
        {content}
      </pre>
    </div>
  );
}

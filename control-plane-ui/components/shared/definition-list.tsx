import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DefinitionListItem {
  term: string;
  description: ReactNode;
  className?: string;
}

interface DefinitionListProps {
  items: DefinitionListItem[];
  className?: string;
}

export function DefinitionList({ items, className }: DefinitionListProps) {
  return (
    <dl className={cn("grid gap-3", className)}>
      {items.map((item) => (
        <div
          key={item.term}
          className={cn("grid grid-cols-[140px_1fr] gap-4", item.className)}
        >
          <dt className="text-sm font-medium text-muted-foreground">
            {item.term}
          </dt>
          <dd className="text-sm min-w-0 break-all">{item.description}</dd>
        </div>
      ))}
    </dl>
  );
}

"use client";

import type { CSSProperties, ReactNode } from "react";
import type { A2UIRendererProps, A2UIOperation, A2UIClassMap } from "../types.js";

// Resolve JSON Pointer path against data object
function resolvePointer(pointer: string, data: Record<string, unknown>): unknown {
  if (!pointer.startsWith("/")) return pointer;

  const parts = pointer.slice(1).split("/");
  let current: unknown = data;

  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    if (typeof current === "object") {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }

  return current;
}

// Resolve any string value that might be a pointer
function resolveValue(value: unknown, data: Record<string, unknown>): unknown {
  if (typeof value === "string" && value.startsWith("/")) {
    return resolvePointer(value, data);
  }
  return value;
}

// Default styles for components
const defaultStyles: Record<string, CSSProperties> = {
  Column: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  Row: {
    display: "flex",
    flexDirection: "row",
    gap: "8px",
    alignItems: "center",
  },
  Card: {
    border: "1px solid #e5e5e5",
    borderRadius: "8px",
    padding: "16px",
    backgroundColor: "#ffffff",
  },
  List: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  Button: {
    padding: "8px 16px",
    backgroundColor: "#0066cc",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: "14px",
  },
  Image: {
    maxWidth: "100%",
    height: "auto",
    borderRadius: "4px",
  },
  Divider: {
    height: "1px",
    backgroundColor: "#e5e5e5",
    border: "none",
    margin: "8px 0",
  },
};

const textStyles: Record<string, CSSProperties> = {
  h1: { fontSize: "24px", fontWeight: 700, margin: "0 0 8px 0" },
  h2: { fontSize: "20px", fontWeight: 600, margin: "0 0 6px 0" },
  h3: { fontSize: "18px", fontWeight: 600, margin: "0 0 4px 0" },
  h4: { fontSize: "16px", fontWeight: 600, margin: "0 0 4px 0" },
  label: { fontSize: "12px", fontWeight: 500, color: "#666666", margin: 0 },
  body: { fontSize: "14px", fontWeight: 400, margin: 0, lineHeight: 1.5 },
  caption: { fontSize: "12px", fontWeight: 400, color: "#888888", margin: 0 },
};

type RenderContext = {
  operations: Map<string, A2UIOperation>;
  data: Record<string, unknown>;
  classes?: A2UIClassMap;
};

function renderOperation(
  op: A2UIOperation,
  context: RenderContext
): ReactNode {
  const { operations, data, classes } = context;
  const props = op.props || {};

  // Render children recursively
  const renderChildren = (childIds?: string[]): ReactNode[] => {
    if (!childIds) return [];
    return childIds
      .map((id) => {
        const childOp = operations.get(id);
        if (!childOp) return null;
        return renderOperation(childOp, context);
      })
      .filter(Boolean) as ReactNode[];
  };

  switch (op.type) {
    case "Column": {
      const style: CSSProperties = {
        ...defaultStyles.Column,
        ...(props.style as CSSProperties),
      };
      return (
        <div key={op.id} style={style} className={classes?.Column}>
          {renderChildren(op.children)}
        </div>
      );
    }

    case "Row": {
      const style: CSSProperties = {
        ...defaultStyles.Row,
        ...(props.style as CSSProperties),
      };
      return (
        <div key={op.id} style={style} className={classes?.Row}>
          {renderChildren(op.children)}
        </div>
      );
    }

    case "Card": {
      const style: CSSProperties = {
        ...defaultStyles.Card,
        ...(props.style as CSSProperties),
      };
      return (
        <div key={op.id} style={style} className={classes?.Card}>
          {renderChildren(op.children)}
        </div>
      );
    }

    case "Text": {
      const variant = (props.variant as string) || "body";
      const content = resolveValue(props.content ?? props.text ?? props.value, data);
      const baseStyle = textStyles[variant] || textStyles.body;
      const style: CSSProperties = {
        ...baseStyle,
        ...(props.style as CSSProperties),
      };
      const className = classes?.Text?.[variant];

      const TagName = variant.startsWith("h") ? (variant as "h1" | "h2" | "h3" | "h4") : "p";

      return (
        <TagName key={op.id} style={style} className={className}>
          {String(content ?? "")}
        </TagName>
      );
    }

    case "List": {
      const items = resolveValue(props.items ?? props.data, data);
      const templateId = props.template as string | undefined;

      if (!Array.isArray(items)) {
        return (
          <div key={op.id} style={defaultStyles.List} className={classes?.List}>
            {renderChildren(op.children)}
          </div>
        );
      }

      // If there's a template, render each item with the template
      if (templateId) {
        const templateOp = operations.get(templateId);
        if (templateOp) {
          return (
            <div key={op.id} style={defaultStyles.List} className={classes?.List}>
              {items.map((item, index) => {
                const itemData = typeof item === "object" && item !== null
                  ? { ...data, ...(item as Record<string, unknown>) }
                  : { ...data, item };
                const itemContext: RenderContext = {
                  ...context,
                  data: itemData,
                };
                return (
                  <div key={`${op.id}-item-${index}`}>
                    {renderOperation({ ...templateOp, id: `${templateOp.id}-${index}` }, itemContext)}
                  </div>
                );
              })}
            </div>
          );
        }
      }

      // Default list rendering
      return (
        <div key={op.id} style={defaultStyles.List} className={classes?.List}>
          {items.map((item, index) => (
            <div key={`${op.id}-item-${index}`} style={{ padding: "4px 0" }}>
              {String(item)}
            </div>
          ))}
        </div>
      );
    }

    case "Button": {
      const label = resolveValue(props.label ?? props.text ?? props.content, data);
      const style: CSSProperties = {
        ...defaultStyles.Button,
        ...(props.style as CSSProperties),
      };
      const disabled = props.disabled as boolean;

      return (
        <button
          key={op.id}
          style={style}
          className={classes?.Button}
          disabled={disabled}
          onClick={() => {
            if (props.onClick && typeof props.onClick === "function") {
              (props.onClick as () => void)();
            }
          }}
        >
          {String(label ?? "Button")}
        </button>
      );
    }

    case "Image": {
      const src = resolveValue(props.src ?? props.url, data) as string;
      const alt = (resolveValue(props.alt, data) as string) || "";
      const style: CSSProperties = {
        ...defaultStyles.Image,
        ...(props.style as CSSProperties),
      };

      return (
        <img
          key={op.id}
          src={src}
          alt={alt}
          style={style}
          className={classes?.Image}
        />
      );
    }

    case "Divider": {
      const style: CSSProperties = {
        ...defaultStyles.Divider,
        ...(props.style as CSSProperties),
      };
      return <hr key={op.id} style={style} className={classes?.Divider} />;
    }

    default:
      return null;
  }
}

export function A2UIRenderer({ operations, data = {}, classes }: A2UIRendererProps) {
  // Build operations map for efficient lookup
  const operationsMap = new Map<string, A2UIOperation>();
  operations.forEach((op) => operationsMap.set(op.id, op));

  // Find root operations (no parentId)
  const rootOps = operations.filter((op) => !op.parentId);

  const context: RenderContext = {
    operations: operationsMap,
    data,
    classes,
  };

  const containerStyle: CSSProperties = {
    padding: "8px 0",
  };

  return (
    <div style={containerStyle}>
      {rootOps.map((op) => renderOperation(op, context))}
    </div>
  );
}

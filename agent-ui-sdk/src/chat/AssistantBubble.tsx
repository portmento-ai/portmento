"use client";

import {type CSSProperties} from "react";
import ReactMarkdown from "react-markdown";
import type {PortmentoChatTheme} from "../types.js";
import {PromptChip} from "./PromptChip.js";

type AssistantBubbleProps = {
  content: string;
  theme: Required<PortmentoChatTheme>;
  isLoading?: boolean;
  onPromptClick?: (prompt: string) => void;
};

type ContentSegment = { type: "text"; value: string } | { type: "prompt"; label: string };

/** Split content into plain text and {{prompt:...}} segments. */
function splitPromptLinks(text: string): ContentSegment[] {
  const regex = /\{\{prompt:([^}]+)\}\}/g;
  const parts: ContentSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: "prompt", label: match[1] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: "text", value: text.slice(lastIndex) });
  }

  return parts;
}

export function AssistantBubble({ content, theme, isLoading, onPromptClick }: AssistantBubbleProps) {
  const style: CSSProperties = {
    color: theme.assistantMessageColor,
    padding: "10px 0",
    maxWidth: "80%",
    marginRight: "auto",
    marginBottom: "8px",
    fontFamily: theme.fontFamily,
    fontSize: theme.fontSize,
    lineHeight: 1.5,
    wordBreak: "break-word",
  };

  const markdownStyle: CSSProperties = {
    margin: 0,
  };

  // Pre-process: extract prompt links from content so they render reliably
  // regardless of how ReactMarkdown handles custom URL schemes.
  const segments = onPromptClick ? splitPromptLinks(content) : null;
  const hasPromptLinks = segments ? segments.some((s) => s.type === "prompt") : false;

  const markdownComponents = {
    p: ({ children }: { children?: React.ReactNode }) => <p style={{ margin: "0 0 8px 0" }}>{children}</p>,
    ul: ({ children }: { children?: React.ReactNode }) => <ul style={{ margin: "0 0 8px 0", paddingLeft: "20px" }}>{children}</ul>,
    ol: ({ children }: { children?: React.ReactNode }) => <ol style={{ margin: "0 0 8px 0", paddingLeft: "20px" }}>{children}</ol>,
    li: ({ children }: { children?: React.ReactNode }) => <li style={{ marginBottom: "4px" }}>{children}</li>,
    code: ({ children }: { children?: React.ReactNode }) => (
      <code
        style={{
          backgroundColor: "rgba(0,0,0,0.05)",
          padding: "2px 4px",
          borderRadius: "3px",
          fontFamily: "monospace",
          fontSize: "0.9em",
        }}
      >
        {children}
      </code>
    ),
    a: ({ href, children }: { href?: string; children?: React.ReactNode }) => (
      <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
    ),
    pre: ({ children }: { children?: React.ReactNode }) => (
      <pre
        style={{
          backgroundColor: "rgba(0,0,0,0.05)",
          padding: "12px",
          borderRadius: "6px",
          overflow: "auto",
          margin: "8px 0",
        }}
      >
        {children}
      </pre>
    ),
  };

  // Scan React children for raw {{prompt:...}} strings and replace with PromptChip components.
  const processPromptChildren = (children: React.ReactNode): React.ReactNode[] => {
    const childArray = Array.isArray(children) ? children : [children];
    return childArray.flatMap((child) => {
      if (typeof child !== "string") return [child];
      return splitPromptLinks(child).map((seg, i) =>
        seg.type === "prompt" ? (
          <PromptChip
            key={`chip-${i}`}
            label={seg.label}
            theme={theme}
            onClick={() => onPromptClick!(seg.label)}
          />
        ) : (
          <span key={`t-${i}`}>{seg.value}</span>
        )
      );
    });
  };

  return (
    <div style={style}>
      <div style={markdownStyle}>
        {hasPromptLinks && segments ? (
          <ReactMarkdown
            components={{
              ...markdownComponents,
              // Process string children to replace {{prompt:...}} with PromptChip components.
              // Applied to both <p> and <li> so prompt links work in paragraphs and bullet lists.
              p: ({ children }: { children?: React.ReactNode }) => (
                <p style={{ margin: "0 0 8px 0" }}>{processPromptChildren(children)}</p>
              ),
              li: ({ children }: { children?: React.ReactNode }) => (
                <li style={{ marginBottom: "4px" }}>{processPromptChildren(children)}</li>
              ),
            }}
          >
            {content}
          </ReactMarkdown>
        ) : (
          <ReactMarkdown components={markdownComponents}>
            {content}
          </ReactMarkdown>
        )}
      </div>
      {isLoading && (
        <span
          style={{
            display: "inline-block",
            width: "8px",
            height: "8px",
            backgroundColor: theme.primaryColor,
            borderRadius: "50%",
            animation: "pulse 1s infinite",
            marginLeft: "4px",
          }}
        />
      )}
    </div>
  );
}

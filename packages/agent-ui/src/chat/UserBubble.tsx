"use client";

import type { CSSProperties } from "react";
import type { PortmentoAttachment, PortmentoChatTheme } from "../types.js";

type UserBubbleProps = {
  content: string;
  theme: Required<PortmentoChatTheme>;
  attachments?: PortmentoAttachment[];
};

export function UserBubble({ content, theme, attachments }: UserBubbleProps) {
  const style: CSSProperties = {
    backgroundColor: theme.userMessageBackground,
    color: theme.userMessageColor,
    padding: "10px 14px",
    borderRadius: "16px 16px 8px 16px",
    maxWidth: "80%",
    marginLeft: "auto",
    marginBottom: "8px",
    fontFamily: theme.fontFamily,
    fontSize: theme.fontSize,
    lineHeight: 1.5,
    wordBreak: "break-word",
  };

  const hasAttachments = attachments && attachments.length > 0;

  return (
    <div style={style}>
      {hasAttachments && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: content ? 8 : 0 }}>
          {attachments.map((file, i) => (
            <div key={i} style={{ width: 48, height: 48, flexShrink: 0 }}>
              {file.kind === "image" ? (
                <img
                  src={`data:${file.mimeType};base64,${file.base64}`}
                  alt={file.fileName ?? "attachment"}
                  style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 6, display: "block" }}
                />
              ) : (
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 6,
                    background: "rgba(255,255,255,0.15)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                  }}
                  title={file.fileName}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span style={{ fontSize: 7, fontWeight: 600, textTransform: "uppercase", opacity: 0.8 }}>
                    {file.mimeType === "text/csv" ? "CSV" : "PDF"}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {content}
    </div>
  );
}

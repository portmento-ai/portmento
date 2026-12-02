"use client";

import { useState, type CSSProperties } from "react";
import type { PortmentoFloatingChatProps } from "../types.js";
import { mergeTheme } from "../theme/types.js";
import { PortmentoChat } from "./PortmentoChat.js";

export function PortmentoFloatingChat({
  open,
  defaultOpen = false,
  onOpenChange,
  launcherLabel = "Chat",
  title = "Portmento Assistant",
  width = 420,
  height = 640,
  offset = 24,
  zIndex = 1000,
  theme,
  style,
  ...chatProps
}: PortmentoFloatingChatProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const mergedTheme = mergeTheme(theme);

  const setOpen = (nextOpen: boolean) => {
    if (open === undefined) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const shellStyle: CSSProperties = {
    position: "fixed",
    right: offset,
    bottom: offset,
    zIndex,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "12px",
  };

  const panelStyle: CSSProperties = {
    width: `min(${typeof width === "number" ? `${width}px` : width}, calc(100vw - 24px))`,
    height: `min(${typeof height === "number" ? `${height}px` : height}, calc(100vh - 24px))`,
    maxHeight: "calc(100vh - 24px)",
    borderRadius: "20px",
    overflow: "hidden",
    border: "1px solid rgba(255,255,255,0.1)",
    background: mergedTheme.backgroundColor,
    boxShadow: "0 24px 80px rgba(15, 23, 42, 0.32)",
    display: "flex",
    flexDirection: "column",
  };

  const headerStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px 16px",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    background:
      "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
    color: mergedTheme.textColor,
  };

  const launcherStyle: CSSProperties = {
    border: "none",
    borderRadius: "999px",
    padding: "14px 18px",
    background: mergedTheme.primaryColor,
    color: mergedTheme.userMessageColor,
    fontFamily: mergedTheme.fontFamily,
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 14px 34px rgba(0, 0, 0, 0.22)",
  };

  const closeButtonStyle: CSSProperties = {
    border: "none",
    background: "transparent",
    color: mergedTheme.textColor,
    cursor: "pointer",
    fontSize: "18px",
    lineHeight: 1,
    padding: "4px",
  };

  return (
    <div style={shellStyle}>
      {isOpen && (
        <div style={panelStyle}>
          <div style={headerStyle}>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <strong style={{ fontSize: "14px" }}>{title}</strong>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              style={closeButtonStyle}
            >
              ×
            </button>
          </div>

          <div style={{ flex: 1, minHeight: 0, padding: "0 8px 8px" }}>
            <PortmentoChat
              {...chatProps}
              theme={theme}
              style={{
                height: "100%",
                borderRadius: "16px",
                overflow: "hidden",
                ...style,
              }}
            />
          </div>
        </div>
      )}

      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        onClick={() => setOpen(!isOpen)}
        style={launcherStyle}
      >
        {isOpen ? "Close" : launcherLabel}
      </button>
    </div>
  );
}

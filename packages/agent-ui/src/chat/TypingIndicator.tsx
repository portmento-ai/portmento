"use client";

import type { CSSProperties } from "react";
import type { PortmentoChatTheme } from "../types.js";

type TypingIndicatorProps = {
  theme: Required<PortmentoChatTheme>;
  label?: string | null;
};

export function TypingIndicator({ theme, label }: TypingIndicatorProps) {
  const containerStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "10px 4px",
    backgroundColor: "transparent",
    borderRadius: 0,
    maxWidth: label ? "none" : "60px",
    marginBottom: "8px",
  };

  const dotStyle: CSSProperties = {
    width: "8px",
    height: "8px",
    backgroundColor: theme.assistantMessageColor,
    borderRadius: "50%",
    opacity: 0.6,
  };

  return (
    <div style={containerStyle}>
      <span style={{ ...dotStyle, animation: "bounce 1.4s ease-in-out 0s infinite" }} />
      <span style={{ ...dotStyle, animation: "bounce 1.4s ease-in-out 0.2s infinite" }} />
      <span style={{ ...dotStyle, animation: "bounce 1.4s ease-in-out 0.4s infinite" }} />
      {label && (
        <span
          style={{
            marginLeft: "6px",
            fontSize: "0.85em",
            opacity: 0.7,
            color: theme.assistantMessageColor,
            fontStyle: "italic",
          }}
        >
          {label}
        </span>
      )}
      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  );
}

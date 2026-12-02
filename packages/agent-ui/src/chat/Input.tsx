"use client";

import {
  useState,
  useCallback,
  useRef,
  useEffect,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { PortmentoChatTheme } from "../types.js";

type PendingFile = {
  id: string;
  kind: "image" | "file";
  mimeType: string;
  base64: string;
  fileName?: string;
};

type InputProps = {
  onSubmit: (text: string) => void;
  onStop: () => void;
  isLoading: boolean;
  theme: Required<PortmentoChatTheme>;
  placeholder?: string;
  pendingFiles?: PendingFile[];
  onRemoveFile?: (id: string) => void;
  externalValue?: string;
  onExternalValueConsumed?: () => void;
};

function PlusIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9 3.75v10.5M3.75 9h10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.5 4.5L6 8l3.5-3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WaveformIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M1.5 9h1.75M4.5 6v6M7 4v10M9.5 6.5v5M12 5v8M14.5 6v6M16.25 9H18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="2" y="2" width="10" height="10" rx="2" fill="currentColor" />
    </svg>
  );
}

function ArrowUpIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8 12V4M4.5 7.5L8 4l3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Input({ onSubmit, onStop, isLoading, theme, placeholder = "Ask anything...", pendingFiles = [], onRemoveFile, externalValue, onExternalValueConsumed }: InputProps) {
  const [value, setValue] = useState("");
  const [isMultiLine, setIsMultiLine] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const singleLineHeightRef = useRef(36);
  const isMultiLineRef = useRef(false);
  useEffect(() => {
    if (textareaRef.current) {
      singleLineHeightRef.current = textareaRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    if (externalValue != null) {
      setValue(externalValue);
      onExternalValueConsumed?.();
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }
  }, [externalValue, onExternalValueConsumed]);

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if ((trimmed || pendingFiles.length > 0) && !isLoading) {
      onSubmit(trimmed);
      setValue("");
      isMultiLineRef.current = false;
      setIsMultiLine(false);
      if (textareaRef.current) {
        textareaRef.current.style.height = `${singleLineHeightRef.current}px`;
      }
    }
  }, [value, isLoading, onSubmit, pendingFiles.length]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const el = e.target;
      setValue(el.value);

      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;

      // Only ever transition TO multi-line, never back — resets on submit
      if (!isMultiLineRef.current && el.scrollHeight > singleLineHeightRef.current + 4) {
        isMultiLineRef.current = true;
        setIsMultiLine(true);
      }
    },
    []
  );

  const iconButtonStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "32px",
    height: "32px",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#6b7280",
    borderRadius: "8px",
    padding: 0,
    flexShrink: 0,
  };

  const agentPillStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px 10px",
    borderRadius: "999px",
    background: "hsl(0 0% 96%)",
    border: "none",
    cursor: "default",
    fontFamily: theme.fontFamily,
    fontSize: "12px",
    fontWeight: 500,
    color: "#374151",
  };

  const actionButtonStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: theme.primaryColor,
    border: "none",
    cursor: "pointer",
    color: "#ffffff",
    flexShrink: 0,
  };

  const actionButton = isLoading ? (
    <button
      type="button"
      onClick={onStop}
      style={actionButtonStyle}
      aria-label="Stop generation"
    >
      <StopIcon />
    </button>
  ) : (value.trim() || pendingFiles.length > 0) ? (
    <button
      type="button"
      onClick={handleSubmit}
      style={actionButtonStyle}
      aria-label="Send message"
    >
      <ArrowUpIcon />
    </button>
  ) : (
    <button type="button" style={iconButtonStyle} aria-label="Voice input">
      <WaveformIcon />
    </button>
  );

  // Default: low opacity shadows
  // Hover: border shadow brightens
  // Focus-within: main shadow darkens + border shadow brightens
  // Hover + focus: same as focus-within
  const mainOpacity = isFocused ? "7.5%" : "3.5%";
  const borderOpacity = (isHovered || isFocused) ? "0.3" : "0.15";
  const boxShadow = `0 0.25rem 1.25rem hsl(0 0% 0% / ${mainOpacity}), 0 0 0 0.5px hsla(0 0% 11% / ${borderOpacity})`;

  // Force multi-line layout when files are attached
  const effectiveMultiLine = isMultiLine || pendingFiles.length > 0;

  const agentPill = (
    <span style={agentPillStyle}>
      Freight Agent
    </span>
  );

  return (
    <div
      style={{ padding: "12px 16px", backgroundColor: theme.backgroundColor }}
    >
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={() => setIsFocused(false)}
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          position: "relative",
          zIndex: 1,
          backgroundColor: "hsl(0 0% 100%)",
          borderRadius: effectiveMultiLine ? "20px" : "999px",
          boxShadow,
          border: "none",
          padding: effectiveMultiLine ? "4px 8px 8px" : "6px 8px",
          transition: "border-radius 0.15s ease",
        }}
      >
        {/* File thumbnails */}
        {pendingFiles.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", padding: "8px 8px 0" }}>
            {pendingFiles.map(file => (
              <div key={file.id} style={{ position: "relative", width: 48, height: 48, flexShrink: 0 }}>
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
                      background: "#f3f4f6",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 2,
                    }}
                    title={file.fileName}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    <span style={{ fontSize: 7, color: "#6b7280", fontWeight: 600, textTransform: "uppercase" }}>
                      {file.mimeType === "text/csv" ? "CSV" : "PDF"}
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onRemoveFile?.(file.id)}
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -4,
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: "#374151",
                    color: "#fff",
                    border: "none",
                    cursor: "pointer",
                    fontSize: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 0,
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Single row: always rendered, holds the textarea + inline controls when single-line */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {/* + button: collapses in multi-line (bottom bar takes over) */}
          <div style={{ width: effectiveMultiLine ? 0 : "auto", overflow: "hidden", flexShrink: 0 }}>
            <button type="button" style={iconButtonStyle} aria-label="Attach">
              <PlusIcon />
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isLoading}
            rows={1}
            style={{
              flex: 1,
              padding: "8px",
              border: "none",
              outline: "none",
              resize: "none",
              backgroundColor: "transparent",
              color: theme.inputColor,
              fontFamily: theme.fontFamily,
              fontSize: theme.fontSize,
              lineHeight: "1.5",
              boxSizing: "border-box",
              overflow: "hidden",
            }}
          />

          {/* Controls: collapses in multi-line (bottom bar takes over) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              width: effectiveMultiLine ? 0 : "auto",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {agentPill}
            {actionButton}
          </div>
        </div>

        {/* Bottom bar: only shown when multi-line */}
        {effectiveMultiLine && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 4px",
            }}
          >
            <button type="button" style={iconButtonStyle} aria-label="Attach">
              <PlusIcon />
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {agentPill}
              {actionButton}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

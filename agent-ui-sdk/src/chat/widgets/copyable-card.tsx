"use client"

import { useState, type CSSProperties } from "react"

export interface CopyableItem {
  label: string
  value: string
}

interface CopyableCardProps {
  title?: string
  items: CopyableItem[]
  style?: CSSProperties
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

async function copyToClipboard(value: string) {
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    const textArea = document.createElement("textarea")
    textArea.value = value
    textArea.style.position = "fixed"
    textArea.style.opacity = "0"
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand("copy")
    document.body.removeChild(textArea)
  }
}

export function CopyableCard({ title, items, style }: CopyableCardProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const handleCopy = async (value: string, index: number) => {
    await copyToClipboard(value)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div
      data-slot="copyable-card"
      style={{
        borderRadius: "8px",
        border: "1px solid #e5e7eb",
        background: "#ffffff",
        overflow: "hidden",
        width: "100%",
        maxWidth: "28rem",
        fontFamily: "inherit",
        ...style,
      }}
    >
      {title && (
        <div
          style={{
            borderBottom: "1px solid #f3f4f6",
            background: "#f9fafb",
            padding: "10px 16px",
          }}
        >
          <h3 style={{ fontSize: "14px", fontWeight: 500, color: "#111827", margin: 0 }}>
            {title}
          </h3>
        </div>
      )}
      <div>
        {items.map((item, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              padding: "12px 16px",
              borderTop: index > 0 ? "1px solid #f3f4f6" : undefined,
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <p style={{ fontSize: "11px", color: "#9ca3af", margin: 0 }}>
                {item.label}
              </p>
              <p
                style={{
                  fontSize: "13px",
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                  color: "#111827",
                  margin: "2px 0 0",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {item.value}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(item.value, index)}
              style={{
                flexShrink: 0,
                padding: "6px",
                borderRadius: "6px",
                border: "none",
                background: "none",
                cursor: "pointer",
                color: copiedIndex === index ? "#16a34a" : "#9ca3af",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "color 150ms ease",
              }}
              aria-label={`Copy ${item.label}`}
            >
              {copiedIndex === index ? <CheckIcon /> : <CopyIcon />}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

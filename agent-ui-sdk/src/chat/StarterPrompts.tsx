"use client"

import { useState, useRef, useEffect, type CSSProperties } from "react"

export type StarterPrompt = {
  label: string
  prompt: string
}

interface StarterPromptsProps {
  prompts: StarterPrompt[]
  onSelect: (prompt: string) => void
  style?: CSSProperties
}

function SparklesIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: "inherit" }}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function ChevronUpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m18 15-6-6-6 6" />
    </svg>
  )
}

export function StarterPrompts({ prompts, onSelect, style }: StarterPromptsProps) {
  const [expanded, setExpanded] = useState(false)
  const [hasOverflow, setHasOverflow] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const checkOverflow = () => {
      if (containerRef.current) {
        setHasOverflow(containerRef.current.scrollWidth > containerRef.current.clientWidth + 4)
      }
    }
    checkOverflow()
    window.addEventListener("resize", checkOverflow)
    return () => window.removeEventListener("resize", checkOverflow)
  }, [prompts])

  if (prompts.length === 0) return null

  return (
    <div
      data-slot="starter-prompts"
      style={{
        position: "relative",
        width: "100%",
        paddingTop: "16px",
        paddingBottom: "4px",
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end", gap: "8px" }}>
        <div
          ref={containerRef}
          style={{
            display: "flex",
            gap: "8px",
            transition: "all 200ms ease",
            ...(expanded
              ? { flexWrap: "wrap-reverse" }
              : { overflow: "hidden", flexWrap: "nowrap" }),
          }}
        >
          {prompts.map((item, i) => (
            <PromptChipButton
              key={i}
              label={item.label}
              onClick={() => onSelect(item.prompt)}
            />
          ))}
        </div>

        {hasOverflow && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            style={{
              display: "flex",
              flexShrink: 0,
              alignItems: "center",
              justifyContent: "center",
              width: "34px",
              height: "34px",
              borderRadius: "12px",
              border: "1px solid #e5e7eb",
              background: "rgba(0,0,0,0.02)",
              cursor: "pointer",
              color: "#9ca3af",
              transition: "all 150ms ease",
            }}
            aria-label={expanded ? "Show less" : "Show more"}
          >
            {expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
          </button>
        )}
      </div>
    </div>
  )
}

function PromptChipButton({ label, onClick }: { label: string; onClick: () => void }) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        flexShrink: 0,
        alignItems: "center",
        gap: hovered ? "8px" : "0px",
        padding: "8px 12px",
        borderRadius: "12px",
        border: `1px solid ${hovered ? "rgba(0,0,0,0.15)" : "#e5e7eb"}`,
        background: hovered ? "rgba(0,0,0,0.03)" : "rgba(0,0,0,0.02)",
        cursor: "pointer",
        fontFamily: "inherit",
        fontSize: "12px",
        fontWeight: 500,
        color: hovered ? "#374151" : "#6b7280",
        textAlign: "left",
        whiteSpace: "nowrap",
        transition: "all 150ms ease",
        outline: "none",
      }}
    >
      <span style={{ maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis" }}>
        {label}
      </span>
      <span
        style={{
          color: "#6b7280",
          display: "inline-flex",
          width: hovered ? "12px" : "0px",
          opacity: hovered ? 1 : 0,
          overflow: "hidden",
          transition: "width 150ms ease, opacity 150ms ease",
        }}
      >
        <ArrowRightIcon />
      </span>
    </button>
  )
}

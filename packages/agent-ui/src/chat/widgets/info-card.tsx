"use client"

import * as React from "react"
import { Badge } from "./components/badge.js"

export interface InfoCardBadge {
  label: string
  variant?: "default" | "secondary" | "destructive" | "outline"
}

export interface InfoCardField {
  label: string
  value: React.ReactNode
}

interface InfoCardProps {
  header: string
  subtitle?: string
  badges?: InfoCardBadge[]
  fields?: InfoCardField[]
  children?: React.ReactNode
  style?: React.CSSProperties
  onClick?: () => void
}

function ExpandIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function CollapseIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
      <path d="m18 15-6-6-6 6" />
    </svg>
  )
}

export function InfoCard({ header, subtitle, badges, fields, children, style, onClick }: InfoCardProps) {
  const [expanded, setExpanded] = React.useState(false)

  return (
    <div
      data-slot="info-card"
      onClick={onClick}
      style={{
        borderRadius: "8px",
        border: "1px solid #e5e7eb",
        background: "#ffffff",
        width: "100%",
        maxWidth: "28rem",
        overflow: "hidden",
        cursor: onClick ? "pointer" : undefined,
        fontFamily: "inherit",
        ...style,
      }}
    >
      {/* Header */}
      <div
        style={{
          borderBottom: "1px solid #f3f4f6",
          background: "#f9fafb",
          padding: "12px 16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3
              title={header}
              style={{
                fontSize: "14px",
                fontWeight: 600,
                color: "#111827",
                margin: 0,
                ...(expanded ? {} : { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }),
              }}
            >
              {header}
            </h3>
            {subtitle && (
              <p
                title={subtitle}
                style={{
                  fontSize: "12px",
                  color: "#6b7280",
                  margin: "2px 0 0",
                  ...(expanded ? {} : { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }),
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
            {badges && badges.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {badges.map((badge, i) => (
                  <Badge key={i} variant={badge.variant ?? "secondary"}>
                    {badge.label}
                  </Badge>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setExpanded(!expanded) }}
              aria-label={expanded ? "Collapse" : "Expand"}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "24px",
                height: "24px",
                borderRadius: "4px",
                border: "none",
                background: "transparent",
                color: "#9ca3af",
                cursor: "pointer",
                padding: 0,
                flexShrink: 0,
              }}
            >
              {expanded ? <CollapseIcon /> : <ExpandIcon />}
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "12px 16px" }}>
        {fields && fields.length > 0 && (
          <dl
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px 16px",
              margin: 0,
            }}
          >
            {fields.map((field, i) => (
              <div key={i} style={{ minWidth: 0 }}>
                <dt style={{ fontSize: "11px", color: "#9ca3af", marginBottom: "2px" }}>{field.label}</dt>
                <dd
                  title={typeof field.value === "string" ? field.value : undefined}
                  style={{
                    fontSize: "13px",
                    color: "#111827",
                    fontWeight: 500,
                    margin: 0,
                    ...(expanded ? { wordBreak: "break-word" as const } : { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const }),
                  }}
                >
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {children && (
          <div style={{ marginTop: fields && fields.length > 0 ? "12px" : undefined }}>{children}</div>
        )}
      </div>
    </div>
  )
}

// Compact variant for list views
interface InfoCardCompactProps {
  header: string
  subtitle?: string
  description?: string
  badges?: InfoCardBadge[]
  meta?: string
  style?: React.CSSProperties
  onClick?: () => void
}

export function InfoCardCompact({ header, subtitle, description, badges, meta, style, onClick }: InfoCardCompactProps) {
  return (
    <div
      data-slot="info-card-compact"
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "16px",
        borderRadius: "8px",
        border: "1px solid #e5e7eb",
        background: "#ffffff",
        padding: "14px 16px",
        width: "100%",
        cursor: onClick ? "pointer" : undefined,
        fontFamily: "inherit",
        ...style,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <h3 style={{ fontSize: "14px", fontWeight: 600, color: "#111827", margin: 0 }}>{header}</h3>
          {badges && badges.length > 0 && (
            <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
              {badges.map((badge, i) => (
                <Badge key={i} variant={badge.variant ?? "secondary"}>
                  {badge.label}
                </Badge>
              ))}
            </div>
          )}
        </div>
        {subtitle && (
          <p style={{ fontSize: "12px", color: "#6b7280", margin: "3px 0 0" }}>{subtitle}</p>
        )}
        {description && (
          <p
            style={{
              fontSize: "13px",
              color: "#374151",
              margin: "4px 0 0",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {description}
          </p>
        )}
      </div>
      {meta && (
        <span style={{ fontSize: "12px", color: "#9ca3af", flexShrink: 0 }}>{meta}</span>
      )}
    </div>
  )
}

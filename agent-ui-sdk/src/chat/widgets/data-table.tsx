"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Badge } from "./components/badge.js"

export type CellType = "text" | "number" | "date" | "status" | "badge" | "link"

export interface Column {
  key: string
  header: string
  type?: CellType
  align?: "left" | "center" | "right"
}

export interface StatusConfig {
  [key: string]: {
    label: string
    variant: "default" | "secondary" | "destructive" | "outline"
  }
}

interface DataTableProps {
  columns: Column[]
  data: Record<string, unknown>[]
  statusConfig?: StatusConfig
  style?: React.CSSProperties
  onRowClick?: (row: Record<string, unknown>) => void
}

function CopyIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="5" width="8" height="8" rx="1.5" />
      <path d="M9 5V3a1.5 1.5 0 0 0-1.5-1.5H3A1.5 1.5 0 0 0 1.5 3v4.5A1.5 1.5 0 0 0 3 9h2" />
    </svg>
  )
}

function CheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 7l3 3L11.5 3.5" />
    </svg>
  )
}

function DownloadIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 1v8M4 6l3 3 3-3" />
      <path d="M1.5 10.5v1A1.5 1.5 0 0 0 3 13h8a1.5 1.5 0 0 0 1.5-1.5v-1" />
    </svg>
  )
}

const COLLAPSED_ROW_LIMIT = 8

export function DataTable({ columns, data, statusConfig, style, onRowClick }: DataTableProps) {
  const [copied, setCopied] = React.useState(false)
  const [expanded, setExpanded] = React.useState(false)
  const canCollapse = data.length > COLLAPSED_ROW_LIMIT
  const visibleData = canCollapse && !expanded ? data.slice(0, COLLAPSED_ROW_LIMIT) : data
  const tableRef = React.useRef<HTMLDivElement>(null)

  // ── Expand/collapse with scroll position preservation ──────────────
  //
  // PROBLEM:
  // The chat uses a MutationObserver-based auto-scroll (useScrollAnchor.ts)
  // that scrolls to the bottom whenever content height grows. When the user
  // expands the table, new rows increase scrollHeight and the observer
  // auto-scrolls to the bottom — pushing the table header out of view.
  // We want the opposite: the header stays fixed and rows appear below it.
  //
  // SOLUTION:
  // 1. Set a `data-suppress-auto-scroll` flag on the scroll container so
  //    the MutationObserver skips its auto-scroll for this DOM change.
  // 2. Use `flushSync` to force React to commit the row changes to the DOM
  //    synchronously, before the observer's microtask fires.
  // 3. Immediately compensate scrollTop so the table header stays at the
  //    same viewport Y position (works for both expand and collapse).
  // 4. Re-enable auto-scroll on the next frame so streaming messages
  //    continue to auto-scroll as normal.
  // ─────────────────────────────────────────────────────────────────────
  const toggleExpanded = () => {
    const el = tableRef.current
    if (!el) { setExpanded(!expanded); return }

    // Find the chat messages scroll container.
    // We look for it by class rather than by overflow detection, because
    // when the table is the last message and content is short, the container
    // might not be scrollable yet (scrollHeight <= clientHeight) — and
    // walking past it would give us the wrong element.
    const scrollParent = el.closest(".portmento-messages") as HTMLElement | null
    if (!scrollParent) { setExpanded(!expanded); return }

    // Step 1: Tell the MutationObserver to ignore the next DOM change
    scrollParent.dataset.suppressAutoScroll = "true"

    // Step 2: Snapshot the table's viewport position before the toggle
    const topBefore = el.getBoundingClientRect().top

    // Step 3: Synchronously flush the state change so rows are added/removed
    // in the DOM immediately (before the observer's callback runs)
    flushSync(() => setExpanded(prev => !prev))

    // Step 4: Adjust scroll to compensate for the height change,
    // keeping the table header at the same visual position
    const topAfter = el.getBoundingClientRect().top
    scrollParent.scrollTop += topAfter - topBefore

    // Step 5: Re-enable auto-scroll for future content (streaming messages)
    requestAnimationFrame(() => {
      scrollParent!.dataset.suppressAutoScroll = "false"
    })
  }

  const toCSVRow = (values: string[]) =>
    values.map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(",")

  const buildCSV = () => {
    const headers = columns.map((c) => c.header)
    const rows = data.map((row) => columns.map((col) => (row[col.key] != null ? String(row[col.key]) : "")))
    return [headers, ...rows].map(toCSVRow).join("\n")
  }

  const copyAsCSV = () => {
    const headers = columns.map((c) => c.header).join("\t")
    const rows = data.map((row) =>
      columns.map((col) => (row[col.key] != null ? String(row[col.key]) : "")).join("\t")
    )
    navigator.clipboard.writeText([headers, ...rows].join("\n")).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  const downloadCSV = () => {
    const blob = new Blob([buildCSV()], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "data.csv"
    a.click()
    URL.revokeObjectURL(url)
  }
  const formatDate = (value: unknown): string => {
    if (!value) return "—"
    const str = String(value)

    // Handle dd/mm/yyyy or d/m/yyyy (Australian date format)
    const slashMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (slashMatch) {
      const [, day, month, year] = slashMatch
      const date = new Date(Number(year), Number(month) - 1, Number(day))
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString("en-AU", { year: "numeric", month: "short", day: "numeric" })
      }
    }

    // Fallback: try native Date parsing (handles ISO 8601, etc.)
    const date = new Date(str)
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString("en-AU", { year: "numeric", month: "short", day: "numeric" })
    }

    // If nothing works, return the raw value
    return str
  }

  const formatNumber = (value: unknown): string => {
    if (value === null || value === undefined) return "—"
    const num = Number(value)
    if (isNaN(num)) return String(value)
    return num.toLocaleString()
  }

  const getAlign = (align?: "left" | "center" | "right"): React.CSSProperties["textAlign"] => {
    if (align === "center") return "center"
    if (align === "right") return "right"
    return "left"
  }

  const renderCell = (column: Column, value: unknown) => {
    const stringValue = value != null ? String(value) : ""

    switch (column.type) {
      case "date":
        return <span style={{ color: "#6b7280" }}>{formatDate(value)}</span>

      case "number":
        return <span style={{ fontVariantNumeric: "tabular-nums", fontFamily: "monospace" }}>{formatNumber(value)}</span>

      case "status": {
        const config = statusConfig?.[stringValue]
        if (config) return <Badge variant={config.variant}>{config.label}</Badge>
        return (
          <Badge variant="outline" style={{ textTransform: "capitalize" }}>
            {stringValue.toLowerCase()}
          </Badge>
        )
      }

      case "badge":
        return <Badge variant="outline">{stringValue}</Badge>

      case "link":
        return (
          <a
            href={stringValue}
            style={{ color: "#2563eb", textDecoration: "underline" }}
            target="_blank"
            rel="noopener noreferrer"
          >
            {stringValue}
          </a>
        )

      default:
        return <span>{stringValue || "—"}</span>
    }
  }

  return (
    <div ref={tableRef} style={{ position: "relative", width: "100%", marginBottom: "24px", ...style }}>
      <div
        data-slot="data-table"
        style={{
          borderRadius: "8px",
          border: "1px solid #e5e7eb",
          background: "#ffffff",
          width: "100%",
          overflowX: "auto",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
          <thead>
            <tr style={{ background: "#f0f1f3", borderBottom: "1px solid #e5e7eb" }}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    padding: "10px 16px",
                    textAlign: getAlign(col.align),
                    fontSize: "11px",
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#6b7280",
                    whiteSpace: "nowrap",
                  }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  style={{ padding: "32px 16px", textAlign: "center", color: "#9ca3af", fontSize: "13px" }}
                >
                  No data available
                </td>
              </tr>
            ) : (
              visibleData.map((row, index) => (
                <tr
                  key={index}
                  onClick={() => onRowClick?.(row)}
                  style={{
                    borderBottom: index < visibleData.length - 1 ? "1px solid #f3f4f6" : undefined,
                    cursor: onRowClick ? "pointer" : undefined,
                    background: "#ffffff",
                  }}
                  onMouseEnter={(e) => { if (onRowClick) (e.currentTarget as HTMLElement).style.background = "#f9fafb" }}
                  onMouseLeave={(e) => { if (onRowClick) (e.currentTarget as HTMLElement).style.background = "#ffffff" }}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{
                        padding: "12px 16px",
                        textAlign: getAlign(col.align),
                        color: "#111827",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {renderCell(col, row[col.key])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {canCollapse && (
        <button
          type="button"
          onClick={toggleExpanded}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            width: "100%",
            padding: "8px 0",
            border: "none",
            background: "transparent",
            color: "#6b7280",
            fontSize: "12px",
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          {expanded ? (
            <>
              <span>Show less</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
                <path d="m18 15-6-6-6 6" />
              </svg>
            </>
          ) : (
            <>
              <span>Show all {data.length} rows</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ pointerEvents: "none" }}>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </>
          )}
        </button>
      )}

      <div style={{ position: "absolute", bottom: "-28px", right: 0, display: "flex", gap: "4px" }}>
        <button
          type="button"
          onClick={downloadCSV}
          title="Download CSV"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 24,
            height: 24,
            borderRadius: 4,
            border: "none",
            background: "transparent",
            color: "#9ca3af",
            cursor: "pointer",
            padding: 0,
          }}
        >
          <DownloadIcon />
        </button>
        <button
          type="button"
          onClick={copyAsCSV}
          title="Copy to clipboard"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 24,
            height: 24,
            borderRadius: 4,
            border: "none",
            background: "transparent",
            color: copied ? "#16a34a" : "#9ca3af",
            cursor: "pointer",
            padding: 0,
            transition: "color 0.15s",
          }}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>
    </div>
  )
}

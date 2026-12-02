"use client"

// TODO: Move this to the harness layer — this should not be under agent control.
// The agent should request confirmation through a structured mechanism, and the
// harness should render/manage the dialog and gate execution on the user's response.

import { type CSSProperties } from "react"

interface ConfirmationDialogProps {
  action: string
  onConfirm?: () => void
  onCancel?: () => void
  disabled?: boolean
  answered?: "confirmed" | "cancelled"
  style?: CSSProperties
}

function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6L6 18" />
      <path d="M6 6l12 12" />
    </svg>
  )
}

export function ConfirmationDialog({
  action,
  onConfirm,
  onCancel,
  disabled = false,
  answered,
  style,
}: ConfirmationDialogProps) {
  if (answered) {
    return (
      <div
        data-slot="confirmation-dialog"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          borderRadius: "8px",
          border: `1px solid ${answered === "confirmed" ? "#d1d5db" : "#e5e7eb"}`,
          background: answered === "confirmed" ? "#f9fafb" : "#ffffff",
          padding: "10px 14px",
          fontFamily: "inherit",
          ...style,
        }}
      >
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 22,
            height: 22,
            borderRadius: "50%",
            background: answered === "confirmed" ? "#4E566A" : "#f3f4f6",
            flexShrink: 0,
          }}
        >
          {answered === "confirmed" ? <CheckIcon /> : <XIcon />}
        </span>
        <span style={{ fontSize: "13px", color: "#374151" }}>
          {action}
        </span>
        <span
          style={{
            fontSize: "11px",
            fontWeight: 500,
            padding: "2px 8px",
            borderRadius: "999px",
            background: answered === "confirmed" ? "#eef0f3" : "#f3f4f6",
            color: answered === "confirmed" ? "#4E566A" : "#6b7280",
          }}
        >
          {answered === "confirmed" ? "Confirmed" : "Cancelled"}
        </span>
      </div>
    )
  }

  return (
    <div
      data-slot="confirmation-dialog"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        borderRadius: "8px",
        border: "1px solid #e5e7eb",
        background: "#ffffff",
        padding: "14px 16px",
        width: "100%",
        maxWidth: "28rem",
        fontFamily: "inherit",
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
        <span style={{ flexShrink: 0, marginTop: "1px" }}>
          <InfoIcon />
        </span>
        <div>
          <span style={{ fontSize: "13px", color: "#6b7280" }}>
            Do you want to proceed with:
          </span>
          <p style={{ fontSize: "13px", fontWeight: 500, color: "#111827", margin: "3px 0 0" }}>
            {action}
          </p>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "8px", justifyContent: "flex-end" }}>
        <button
          type="button"
          onClick={onCancel}
          disabled={disabled}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            height: "32px",
            padding: "0 12px",
            borderRadius: "6px",
            border: "1px solid #e5e7eb",
            background: "#ffffff",
            fontSize: "13px",
            color: "#6b7280",
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.5 : 1,
            fontFamily: "inherit",
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={disabled}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            height: "32px",
            padding: "0 12px",
            borderRadius: "6px",
            border: "none",
            background: "#4E566A",
            fontSize: "13px",
            fontWeight: 500,
            color: "#ffffff",
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.5 : 1,
            fontFamily: "inherit",
          }}
        >
          Confirm
        </button>
      </div>
    </div>
  )
}

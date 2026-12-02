"use client"

import * as React from "react"

export type StepStatus = "completed" | "current" | "upcoming"

export interface TimelineStep {
  id: string
  label: string
  description?: string
  status: StepStatus
  timestamp?: string
}

interface ProgressTimelineProps {
  steps: TimelineStep[]
  orientation?: "vertical" | "horizontal"
  showCheckmarks?: boolean
  style?: React.CSSProperties
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M2.5 7l3 3L11.5 3.5" stroke="#ffffff" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SpinnerIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ animation: "spin 1s linear infinite" }}>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      <circle cx="7" cy="7" r="5.5" stroke="#111827" strokeWidth="1.5" strokeDasharray="22 10" />
    </svg>
  )
}

function CircleIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <circle cx="5" cy="5" r="4" stroke="#d1d5db" strokeWidth="1.5" />
    </svg>
  )
}

function FilledDotIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <circle cx="5" cy="5" r="4" fill="#111827" />
    </svg>
  )
}

function StepIcon({ status, showCheckmark = true }: { status: StepStatus; showCheckmark?: boolean }) {
  if (status === "completed") {
    return (
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: showCheckmark ? "#111827" : "#ffffff",
          border: showCheckmark ? undefined : "2px solid #111827",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {showCheckmark ? <CheckIcon /> : <FilledDotIcon />}
      </div>
    )
  }
  if (status === "current") {
    return (
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: "#ffffff",
          border: "2px solid #111827",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <SpinnerIcon />
      </div>
    )
  }
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: "50%",
        background: "#ffffff",
        border: "2px solid #d1d5db",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <CircleIcon />
    </div>
  )
}

export function ProgressTimeline({ steps, orientation = "vertical", showCheckmarks = true, style }: ProgressTimelineProps) {
  if (orientation === "horizontal") {
    return (
      <div
        data-slot="progress-timeline"
        style={{ display: "flex", alignItems: "flex-start", width: "100%", overflowX: "auto", ...style }}
      >
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1
          return (
            <div key={step.id} style={{ display: "flex", alignItems: "center", flex: isLast ? undefined : 1 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                <StepIcon status={step.status} showCheckmark={showCheckmarks} />
                <div style={{ textAlign: "center", maxWidth: "6rem" }}>
                  <p
                    style={{
                      fontSize: "12px",
                      fontWeight: 500,
                      color: step.status === "upcoming" ? "#9ca3af" : "#111827",
                      margin: 0,
                    }}
                  >
                    {step.label}
                  </p>
                  {step.timestamp && (
                    <span style={{ fontSize: "11px", color: "#9ca3af", display: "block", marginTop: 2 }}>
                      {step.timestamp}
                    </span>
                  )}
                </div>
              </div>
              {!isLast && (
                <div
                  style={{
                    flex: 1,
                    height: 1.5,
                    minWidth: "2rem",
                    margin: "0 8px",
                    marginTop: "-2rem",
                    background: step.status === "completed" ? "#111827" : "#e5e7eb",
                  }}
                />
              )}
            </div>
          )
        })}
      </div>
    )
  }

  // Vertical
  return (
    <div
      data-slot="progress-timeline"
      style={{ display: "flex", flexDirection: "column", width: "100%", maxWidth: "28rem", ...style }}
    >
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1
        return (
          <div key={step.id} style={{ display: "flex", gap: "16px" }}>
            {/* Icon + line */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <StepIcon status={step.status} showCheckmark={showCheckmarks} />
              {!isLast && (
                <div
                  style={{
                    width: 2,
                    flex: 1,
                    minHeight: "2rem",
                    margin: "4px 0",
                    background: step.status === "completed" ? "#111827" : "#e5e7eb",
                  }}
                />
              )}
            </div>

            {/* Content */}
            <div style={{ flex: 1, paddingBottom: isLast ? 0 : "24px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", minHeight: "32px" }}>
                <p
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color: step.status === "upcoming" ? "#9ca3af" : "#111827",
                    margin: 0,
                  }}
                >
                  {step.label}
                </p>
                {step.timestamp && (
                  <span style={{ fontSize: "12px", color: "#9ca3af" }}>{step.timestamp}</span>
                )}
              </div>
              {step.description && (
                <p style={{ fontSize: "12px", color: "#6b7280", margin: "4px 0 0" }}>{step.description}</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

"use client"

import * as React from "react"

export interface Choice {
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
}

interface ChoiceSelectorProps {
  choices: Choice[]
  onSelect?: (choice: Choice) => void
  selectedId?: string
  disabled?: boolean
  style?: React.CSSProperties
}

export function ChoiceSelector({
  choices,
  onSelect,
  selectedId,
  disabled = false,
  style,
}: ChoiceSelectorProps) {
  const [selected, setSelected] = React.useState<string | undefined>(selectedId)

  // Keep internal state in sync when controlled selectedId changes
  React.useEffect(() => {
    if (selectedId !== undefined) {
      setSelected(selectedId)
    }
  }, [selectedId])

  const displayChoices = choices.slice(0, 6)

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%", maxWidth: "28rem", ...style }}>
      {displayChoices.map((choice) => {
        const isSelected = selected === choice.id

        return (
          <button
            key={choice.id}
            type="button"
            onClick={() => {
              if (disabled) return
              setSelected(choice.id)
              onSelect?.(choice)
            }}
            disabled={disabled}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              borderRadius: "8px",
              border: isSelected ? "1.5px solid #374151" : "1px solid #e5e7eb",
              padding: "12px 16px",
              textAlign: "left",
              background: isSelected ? "#f3f4f6" : "#ffffff",
              cursor: disabled ? "not-allowed" : "pointer",
              opacity: disabled && !isSelected ? 0.5 : 1,
              width: "100%",
              fontFamily: "inherit",
            }}
          >
            {choice.icon && (
              <span
                style={{
                  display: "flex",
                  width: 32,
                  height: 32,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 6,
                  background: "#f3f4f6",
                  color: "#6b7280",
                  flexShrink: 0,
                }}
              >
                {choice.icon}
              </span>
            )}

            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "#111827",
                  margin: 0,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {choice.label}
              </p>
              {choice.description && (
                <p
                  style={{
                    fontSize: "12px",
                    color: "#6b7280",
                    margin: "2px 0 0",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {choice.description}
                </p>
              )}
            </div>

            <span
              style={{
                display: "flex",
                width: 20,
                height: 20,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                border: isSelected ? "2px solid #111827" : "2px solid #d1d5db",
                background: isSelected ? "#111827" : "#ffffff",
                flexShrink: 0,
              }}
            >
              {isSelected && (
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                  <path
                    d="M1 4l2.5 2.5L9 1"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}

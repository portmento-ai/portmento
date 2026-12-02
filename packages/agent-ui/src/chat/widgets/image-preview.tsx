"use client"

import type { CSSProperties } from "react"

const FALLBACK_IMAGE = "data:image/jpeg;base64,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"

export interface ImagePreviewProps {
  url: string
  alt?: string
  caption?: string
  style?: CSSProperties
}

// TODO: Actually try loading the real URL first, falling back to FALLBACK_IMAGE on error.
export function ImagePreview({ url, alt, caption, style }: ImagePreviewProps) {
  return (
    <div
      data-slot="image-preview"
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
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
        }}
      >
        <img
          src={FALLBACK_IMAGE}
          alt={alt ?? caption ?? "Image preview"}
          style={{ width: "200px", height: "100px", objectFit: "contain" }}
        />
      </div>
      {caption && (
        <div
          style={{
            borderTop: "1px solid #f3f4f6",
            padding: "8px 12px",
            fontSize: "12px",
            color: "#6b7280",
          }}
        >
          {caption}
        </div>
      )}
    </div>
  )
}

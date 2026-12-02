"use client"

import * as React from "react"

export interface MapMarker {
  lat: number
  lng: number
  label?: string
}

export interface MapEmbedProps {
  address?: string
  lat?: number
  lng?: number
  markers?: MapMarker[]
  zoom?: number
  style?: React.CSSProperties
}

function buildEmbedUrl({ address, lat, lng, zoom }: MapEmbedProps): string {
  const query = address ?? `${lat},${lng}`
  const params = new URLSearchParams({ q: query })
  if (zoom) params.set("z", String(zoom))
  return `https://www.google.com/maps?${params.toString()}&output=embed`
}

export function MapEmbed({ address, lat, lng, markers, zoom = 15, style }: MapEmbedProps) {
  if (!address && (lat == null || lng == null)) return null

  const src = buildEmbedUrl({ address, lat, lng, zoom })

  return (
    <div
      data-slot="map-embed"
      style={{
        width: "100%",
        maxWidth: "28rem",
        borderRadius: "12px",
        overflow: "hidden",
        border: "1px solid #e5e7eb",
        ...style,
      }}
    >
      <iframe
        src={src}
        width="100%"
        height="250"
        style={{ border: "none", display: "block" }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title={address ?? `Map at ${lat}, ${lng}`}
      />
      {/* Marker labels below the map */}
      {markers && markers.length > 0 && markers.some((m) => m.label) && (
        <div
          style={{
            padding: "8px 12px",
            background: "#f9fafb",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          {markers
            .filter((m) => m.label)
            .map((m, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "13px",
                  color: "#374151",
                }}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="#ef4444"
                  stroke="none"
                  style={{ flexShrink: 0 }}
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                </svg>
                <span>{m.label}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

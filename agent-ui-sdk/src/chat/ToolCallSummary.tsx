import {useState} from "react";

export function ToolCallSummary({
                                    items,
                                    defaultOpen = false,
                                }: {
    items: { id: string; label: string; status: "running" | "completed" }[];
    defaultOpen?: boolean;
}) {
    const [open, setOpen] = useState(defaultOpen);
    const allCompleted = items.every((i) => i.status === "completed");
    const count = items.length;

    return (
        <div style={{margin: "6px 0 8px"}}>
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "6px 12px",
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    background: "#f9fafb",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: "13px",
                    color: "#374151",
                    fontWeight: 500,
                    lineHeight: 1,
                }}
            >
        <span
            style={{
                display: "inline-flex",
                transition: "transform 150ms ease",
                transform: open ? "rotate(90deg)" : "rotate(0deg)",
                fontSize: "10px",
                color: "#9ca3af",
            }}
        >
          &#9654;
        </span>

                {/* status indicator */}
                {allCompleted ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"
                         strokeLinecap="round" strokeLinejoin="round"
                         style={{flexShrink: 0, pointerEvents: "none", background: "none"}}>
                        <path
                            d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                    </svg>
                ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"
                         strokeLinecap="round" strokeLinejoin="round" style={{
                        flexShrink: 0,
                        pointerEvents: "none",
                        background: "none",
                        animation: "portmento-spin 1s linear infinite"
                    }}>
                        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                )}

                <span>{count} Tool Call{count !== 1 ? "s" : ""}</span>
            </button>

            {open && (
                <div
                    style={{
                        marginTop: "6px",
                        marginLeft: "12px",
                        padding: "8px 12px",
                        borderLeft: "2px solid #e5e7eb",
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                        background: "transparent",
                        borderRadius: "0 10px 10px 0",
                    }}
                >
                    {items.map((item) => {
                        const isRunning = item.status === "running";
                        return (
                            <div key={item.id}
                                 style={{display: "flex", alignItems: "center", gap: "8px", fontSize: "13px"}}>
                <span
                    style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: isRunning ? "#9ca3af" : "#6b7280",
                        flexShrink: 0,
                        ...(isRunning ? {animation: "portmento-pulse 1.5s ease-in-out infinite"} : {}),
                    }}
                />
                                <span style={{color: "#374151"}}>{item.label}</span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
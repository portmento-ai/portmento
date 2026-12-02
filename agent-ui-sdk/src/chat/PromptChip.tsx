import type {PortmentoChatTheme} from "../types.js";
import {useState} from "react";

export function PromptChip({
                               label,
                               theme,
                               onClick,
                           }: {
    label: string;
    theme: Required<PortmentoChatTheme>;
    onClick: () => void;
}) {
    const [hovered, setHovered] = useState(false);

    return (
        <button
            type="button"
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            title={label}
            style={{
                display: "inline",
                padding: 0,
                margin: 0,
                border: "none",
                background: "none",
                fontSize: "inherit",
                fontFamily: "inherit",
                fontWeight: "inherit",
                color: theme.primaryColor,
                cursor: "pointer",
                textDecoration: "underline",
                textDecorationStyle: "dashed",
                textUnderlineOffset: "3px",
                textDecorationColor: hovered ? theme.primaryColor : "rgba(0,0,0,0.3)",
                opacity: hovered ? 0.85 : 1,
                lineHeight: "inherit",
                transition: "all 150ms ease",
            }}
        >
            {label}
        </button>
    );
}
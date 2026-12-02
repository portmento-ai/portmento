export type { PortmentoChatTheme } from "../types.js";

export const defaultTheme: Required<import("../types.js").PortmentoChatTheme> = {
  primaryColor: "#4E566A",
  backgroundColor: "#ffffff",
  textColor: "#1a1a1a",
  userMessageBackground: "#4E566A",
  userMessageColor: "#ffffff",
  assistantMessageBackground: "#f5f5f5",
  assistantMessageColor: "#1a1a1a",
  inputBackground: "#ffffff",
  inputColor: "#1a1a1a",
  separatorColor: "#e5e5e5",
  fontFamily: 'var(--font-inter), Inter, sans-serif',
  borderRadius: "8px",
  fontSize: "14px",
};

export function mergeTheme(
  custom?: import("../types.js").PortmentoChatTheme
): Required<import("../types.js").PortmentoChatTheme> {
  return { ...defaultTheme, ...custom };
}

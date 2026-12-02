export { PortmentoProvider } from "./provider/PortmentoProvider.js";
export { PortmentoChat } from "./chat/PortmentoChat.js";
export { PortmentoFloatingChat } from "./chat/PortmentoFloatingChat.js";
export { A2UIRenderer } from "./renderer/A2UIRenderer.js";
export { usePortmentoChat } from "./hooks/usePortmentoChat.js";
export { useScrollAnchor, useAutoScroll } from "./hooks/useScrollAnchor.js";

export type {
  PortmentoChatTheme,
  PortmentoChatProps,
  PortmentoFloatingChatProps,
  PortmentoProviderProps,
  A2UIClassMap,
  A2UIRendererProps,
  UsePortmentoChatReturn,
  PortmentoMessage,
  PortmentoAttachment,
  A2UIOperation,
  MessageStatus,
} from "./types.js";

export type {
  UseScrollAnchorOptions,
  UseScrollAnchorReturn,
} from "./hooks/useScrollAnchor.js";

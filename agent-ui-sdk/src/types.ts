import type { ReactNode, ComponentType, CSSProperties } from "react";

// Provider types
export type PortmentoProviderProps = {
  publishableKey: string;
  getToken: () => Promise<string>;
  /** Extra headers forwarded to the middleware on every request */
  headers?: Record<string, string>;
  children: ReactNode;
};

export type PortmentoContextValue = {
  publishableKey: string;
  agentId: string;
  getToken: () => Promise<string>;
  /** Post a request to the ag-ui endpoint. Headers and URL are managed by the provider. */
  fetchAgui: (body: Record<string, unknown>) => Promise<Response>;
};

// Theme types
export type PortmentoChatTheme = {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  userMessageBackground?: string;
  userMessageColor?: string;
  assistantMessageBackground?: string;
  assistantMessageColor?: string;
  inputBackground?: string;
  inputColor?: string;
  separatorColor?: string;
  fontFamily?: string;
  borderRadius?: string;
  fontSize?: string;
};

// Chat component types
export type PortmentoChatProps = {
  theme?: PortmentoChatTheme;
  /** Rendered when the chat cannot connect to the backend */
  fallback?: import("react").ReactNode;
  components?: {
    UserMessage?: ComponentType<{ content: string }>;
    AssistantMessage?: ComponentType<{ content: string; isLoading?: boolean }>;
    Input?: ComponentType<{ onSubmit: (text: string) => void; isLoading: boolean }>;
    Header?: ComponentType;
    TypingIndicator?: ComponentType;
  };
  className?: string;
  style?: CSSProperties;
};

export type PortmentoFloatingChatProps = PortmentoChatProps & {
  /** Controlled open state */
  open?: boolean;
  /** Initial open state when uncontrolled */
  defaultOpen?: boolean;
  /** Called when the floating panel opens or closes */
  onOpenChange?: (open: boolean) => void;
  /** Floating launcher label */
  launcherLabel?: string;
  /** Floating panel title */
  title?: string;
  /** Panel width */
  width?: CSSProperties["width"];
  /** Panel height */
  height?: CSSProperties["height"];
  /** Distance from viewport edges */
  offset?: CSSProperties["bottom"];
  /** Floating layer z-index */
  zIndex?: number;
};

// Message types
export type PortmentoToolCall = {
  id: string;
  function: { name: string; arguments: string };
};

export type PortmentoAttachment = {
  kind: "image" | "file";
  mimeType: string;
  base64: string;
  fileName?: string;
};

export type PortmentoMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: PortmentoAttachment[];
  toolCalls?: PortmentoToolCall[];
  createdAt?: Date;
};

// Message status for UI feedback
export type MessageStatus = "sending" | "sent" | "failed";

export type ToolCallProgressItem = {
  id: string;
  name: string;
  label: string;
  status: "running" | "completed";
};

export type PortmentoRunPhase =
  | "idle"
  | "tool_progress"
  | "awaiting_text"
  | "text_stream";

// Hook return type
export type UsePortmentoChatReturn = {
  /** All chat messages */
  messages: PortmentoMessage[];
  /** Messages from before the current run — always fully rendered */
  settledMessages: PortmentoMessage[];
  /** Messages produced during the current run — widgets suppressed while loading */
  currentRunMessages: PortmentoMessage[];
  /** Send a new message */
  sendMessage: (text: string, attachments?: PortmentoAttachment[], backendText?: string) => Promise<void>;
  /** Whether the agent is currently running */
  isLoading: boolean;
  /** Stop the current agent run */
  stop: () => void;
  /** Current error message, if any */
  error: string | null;
  /** Retry the last failed message */
  retry: () => Promise<void>;
  /** Clear the current error state */
  clearError: () => void;
  /** Whether a retry is available */
  canRetry: boolean;
  /** Status of each message by ID */
  messageStatus: Record<string, MessageStatus>;
  /** Get status for a specific message */
  getMessageStatus: (messageId: string) => MessageStatus | undefined;
  /** Label of the currently executing tool call, if any */
  activeToolLabel: string | null;
  /** Tool calls observed during the current run */
  activeToolCalls: ToolCallProgressItem[];
  /** Display tool calls currently being streamed (args not yet complete) */
  activeDisplayTools: { id: string; name: string }[];
  /** Current loading/rendering phase for the active run */
  runPhase: PortmentoRunPhase;
};

// A2UI types
export type A2UIOperation = {
  id: string;
  type: string;
  parentId?: string;
  props?: Record<string, unknown>;
  children?: string[];
};

export type A2UIRendererProps = {
  operations: A2UIOperation[];
  data?: Record<string, unknown>;
  classes?: A2UIClassMap;
};

export type A2UIClassMap = {
  Column?: string;
  Row?: string;
  Card?: string;
  Text?: Record<string, string>;
  List?: string;
  Button?: string;
  Image?: string;
  Divider?: string;
};

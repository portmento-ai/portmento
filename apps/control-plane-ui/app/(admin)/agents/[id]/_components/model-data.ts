export const MODEL_OPTIONS = [
  {
    provider: "openai",
    label: "OpenAI",
    models: [
      { id: "gpt-5.4", label: "GPT-5.4", tag: "latest", desc: "Most capable" },
      { id: "gpt-4.1", label: "GPT-4.1", tag: null, desc: "Strong all-rounder" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 Mini", tag: "fast", desc: "Fast & affordable" },
      { id: "gpt-4.1-nano", label: "GPT-4.1 Nano", tag: "cheapest", desc: "Ultra low cost" },
      { id: "gpt-4o", label: "GPT-4o", tag: null, desc: "Multimodal" },
      { id: "gpt-4o-mini", label: "GPT-4o Mini", tag: null, desc: "Compact multimodal" },
    ],
  },
  {
    provider: "anthropic",
    label: "Anthropic",
    models: [
      { id: "claude-opus-4-6", label: "Claude Opus 4.6", tag: "latest", desc: "Most capable" },
      { id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6", tag: null, desc: "Balanced" },
      { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5", tag: "fast", desc: "Fast & affordable" },
    ],
  },
] as const;

export const MODEL_MAP = new Map(
  MODEL_OPTIONS.flatMap((g) =>
    g.models.map((m) => [
      `${g.provider}:${m.id}`,
      { ...m, provider: g.provider, providerLabel: g.label },
    ])
  )
);

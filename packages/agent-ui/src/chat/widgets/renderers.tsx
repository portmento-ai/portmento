"use client";

import { useState } from "react";
import { z } from "zod";
import { useAgent } from "@copilotkit/react-core/v2";
import { usePortmentoContext } from "../../provider/PortmentoProvider.js";
import { ChoiceSelector } from "./choice-selector.js";
import { DataTable } from "./data-table.js";
import { ProgressTimeline } from "./progress-timeline.js";
import { InfoCard, InfoCardCompact } from "./info-card.js";
import { CopyableCard } from "./copyable-card.js";
import { MapEmbed } from "./map-embed.js";
import { ImagePreview } from "./image-preview.js";
import { ConfirmationDialog } from "./confirmation-dialog.js";

// ─── Schemas ──────────────────────────────────────────────────────────────────

export const choiceSelectorSchema = z.object({
  choices: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      description: z.string().optional(),
    })
  ),
});

export const dataTableSchema = z.object({
  columns: z.array(
    z.object({
      key: z.string(),
      header: z.string(),
      type: z.enum(["text", "number", "date", "status", "badge", "link"]).optional(),
      align: z.enum(["left", "center", "right"]).optional(),
    })
  ),
  data: z.array(z.record(z.string(), z.unknown())),
  statusConfig: z
    .record(
      z.string(),
      z.object({
        label: z.string(),
        variant: z.enum(["default", "secondary", "destructive", "outline"]),
      })
    )
    .optional(),
});

export const progressTimelineSchema = z.object({
  steps: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      description: z.string().optional(),
      status: z.enum(["completed", "current", "upcoming"]),
      timestamp: z.string().optional(),
    })
  ),
  orientation: z.enum(["vertical", "horizontal"]).optional(),
  showCheckmarks: z.boolean().optional(),
});

export const infoCardSchema = z.object({
  header: z.string(),
  subtitle: z.string().optional(),
  badges: z.array(
    z.object({
      label: z.string(),
      variant: z.enum(["default", "secondary", "destructive", "outline"]).optional(),
    })
  ).optional(),
  fields: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
    })
  ).optional(),
});

export const infoCardCompactSchema = z.object({
  header: z.string(),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  badges: z.array(
    z.object({
      label: z.string(),
      variant: z.enum(["default", "secondary", "destructive", "outline"]).optional(),
    })
  ).optional(),
  meta: z.string().optional(),
});

export const copyableCardSchema = z.object({
  title: z.string().optional(),
  items: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
    })
  ),
});

export const imagePreviewSchema = z.object({
  url: z.string(),
  alt: z.string().optional(),
  caption: z.string().optional(),
});

// TODO: Move to harness — should not be under agent control.
export const confirmationDialogSchema = z.object({
  action: z.string(),
});

export const mapEmbedSchema = z.object({
  address: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  markers: z.array(
    z.object({
      lat: z.number(),
      lng: z.number(),
      label: z.string().optional(),
    })
  ).optional(),
  zoom: z.number().optional(),
});

// ─── Renderer components ──────────────────────────────────────────────────────

type RendererStatus = "inProgress" | "executing" | "complete";

// display_choice_selector
// The backend run finishes immediately after the tool returns. The widget renders
// in "complete" status and stays interactive until the user selects, which sends
// a new message and triggers a new agent run.
export function ChoiceSelectorRenderer({
  parameters,
  status,
  followUpUserMessage,
}: {
  parameters: Partial<z.infer<typeof choiceSelectorSchema>>;
  status: RendererStatus;
  /** Content of the next user message, if any — used to restore selection after remount */
  followUpUserMessage?: string;
}) {
  const { agentId } = usePortmentoContext();
  const { agent } = useAgent({ agentId });
  const [localSelectedId, setLocalSelectedId] = useState<string | undefined>(undefined);

  // Derive selection from message history: if a follow-up user message matches a choice label, that choice was selected
  const historicalSelectedId = parameters.choices?.find(
    (c) => c.label === followUpUserMessage
  )?.id;

  const selectedId = localSelectedId ?? historicalSelectedId;

  if (status === "inProgress" || !parameters.choices) return null;

  return (
    <ChoiceSelector
      choices={parameters.choices}
      selectedId={selectedId}
      disabled={selectedId !== undefined}
      onSelect={(choice) => {
        if (selectedId !== undefined || !agent) return;
        setLocalSelectedId(choice.id);
        agent.addMessage({ id: crypto.randomUUID(), role: "user", content: choice.label });
        agent.runAgent();
      }}
    />
  );
}

// display_data_table
export function DataTableRenderer({
  parameters,
  status,
}: {
  parameters: Partial<z.infer<typeof dataTableSchema>>;
  status: RendererStatus;
}) {
  if (status === "inProgress" || !parameters.columns) return null;
  return <DataTable columns={parameters.columns} data={parameters.data ?? []} statusConfig={parameters.statusConfig} />;
}

// display_info_card
export function InfoCardRenderer({
  parameters,
  status,
}: {
  parameters: Partial<z.infer<typeof infoCardSchema>>;
  status: RendererStatus;
}) {
  if (status === "inProgress" || !parameters.header) return null;
  return (
    <InfoCard
      header={parameters.header}
      subtitle={parameters.subtitle}
      badges={parameters.badges}
      fields={parameters.fields?.map((f) => ({ label: f.label, value: f.value }))}
    />
  );
}

// display_info_card_compact
export function InfoCardCompactRenderer({
  parameters,
  status,
}: {
  parameters: Partial<z.infer<typeof infoCardCompactSchema>>;
  status: RendererStatus;
}) {
  if (status === "inProgress" || !parameters.header) return null;
  return (
    <InfoCardCompact
      header={parameters.header}
      subtitle={parameters.subtitle}
      description={parameters.description}
      badges={parameters.badges}
      meta={parameters.meta}
    />
  );
}

// display_progress_timeline
export function ProgressTimelineRenderer({
  parameters,
  status,
}: {
  parameters: Partial<z.infer<typeof progressTimelineSchema>>;
  status: RendererStatus;
}) {
  if (status === "inProgress" || !parameters.steps) return null;

  // When the tool call is complete, promote any "current" steps to "completed"
  // so the spinner doesn't keep spinning forever.
  const steps = status === "complete"
    ? parameters.steps.map((s) => s.status === "current" ? { ...s, status: "completed" as const } : s)
    : parameters.steps;

  return <ProgressTimeline steps={steps} orientation={parameters.orientation} showCheckmarks={parameters.showCheckmarks} />;
}

// display_copyable_card
export function CopyableCardRenderer({
  parameters,
  status,
}: {
  parameters: Partial<z.infer<typeof copyableCardSchema>>;
  status: RendererStatus;
}) {
  if (status === "inProgress" || !parameters.items) return null;
  return <CopyableCard title={parameters.title} items={parameters.items} />;
}

// display_confirmation_dialog
// TODO: Move to harness — should not be under agent control.
export function ConfirmationDialogRenderer({
  parameters,
  status,
  followUpUserMessage,
}: {
  parameters: Partial<z.infer<typeof confirmationDialogSchema>>;
  status: RendererStatus;
  followUpUserMessage?: string;
}) {
  const { agentId } = usePortmentoContext();
  const { agent } = useAgent({ agentId });
  const [localAnswer, setLocalAnswer] = useState<"confirmed" | "cancelled" | undefined>(undefined);

  // Derive answer from message history
  const historicalAnswer =
    followUpUserMessage === "Confirmed" ? "confirmed" as const
    : followUpUserMessage === "Cancelled" ? "cancelled" as const
    : undefined;

  const answered = localAnswer ?? historicalAnswer;

  if (status === "inProgress" || !parameters.action) return null;

  return (
    <ConfirmationDialog
      action={parameters.action}
      answered={answered}
      disabled={answered !== undefined}
      onConfirm={() => {
        if (answered !== undefined || !agent) return;
        setLocalAnswer("confirmed");
        agent.addMessage({ id: crypto.randomUUID(), role: "user", content: "Confirmed" });
        agent.runAgent();
      }}
      onCancel={() => {
        if (answered !== undefined || !agent) return;
        setLocalAnswer("cancelled");
        agent.addMessage({ id: crypto.randomUUID(), role: "user", content: "Cancelled" });
        agent.runAgent();
      }}
    />
  );
}

// display_image_preview
export function ImagePreviewRenderer({
  parameters,
  status,
}: {
  parameters: Partial<z.infer<typeof imagePreviewSchema>>;
  status: RendererStatus;
}) {
  console.debug("[ImagePreviewRenderer]", { status, parameters });
  if (status === "inProgress" || !parameters.url) {
    console.debug("[ImagePreviewRenderer] skipped — inProgress or no url", { status, url: parameters.url });
    return null;
  }
  return (
    <ImagePreview
      url={parameters.url}
      alt={parameters.alt}
      caption={parameters.caption}
    />
  );
}

// display_map
export function MapEmbedRenderer({
  parameters,
  status,
}: {
  parameters: Partial<z.infer<typeof mapEmbedSchema>>;
  status: RendererStatus;
}) {
  if (status === "inProgress") return null;
  if (!parameters.address && (parameters.lat == null || parameters.lng == null)) return null;
  return (
    <MapEmbed
      address={parameters.address}
      lat={parameters.lat}
      lng={parameters.lng}
      markers={parameters.markers}
      zoom={parameters.zoom}
    />
  );
}

import type { QueueItem } from "@/lib/api";

export type QueueSlug = "preparation" | "transmittal" | "monitoring";
export type QueueQueryParams = Record<string, string | string[] | undefined>;

export const OWNER_OPTIONS = [
  "REGISTRATION",
  "WARD",
  "BILLING",
  "CLAIMS",
  "CLAIMS_SUPERVISOR",
  "LIAISON",
  "MONITORING",
  "MANAGEMENT",
] as const;

export const QUEUE_META: Record<
  QueueSlug,
  { title: string; description: string; path: string }
> = {
  preparation: {
    title: "Preparation Queue",
    description: "Cases requiring claims preparation or correction action.",
    path: "/queues/preparation",
  },
  transmittal: {
    title: "Transmittal Queue",
    description:
      "Cases cleared for submission and awaiting transmittal activity.",
    path: "/queues/transmittal",
  },
  monitoring: {
    title: "Monitoring Queue",
    description:
      "Submitted claims pending PHIC status, payment, or closure updates.",
    path: "/queues/monitoring",
  },
};

export function firstValue(input: string | string[] | undefined) {
  if (Array.isArray(input)) return input[0];
  return input;
}

export function normalizeLimit(limitRaw: string | undefined) {
  const parsed = limitRaw ? Number(limitRaw) : 8;
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 50 ? parsed : 8;
}

export function queueTone(item: QueueItem) {
  if (item.is_returned) return "queue-card-returned";
  if (item.has_deficiency_flag || item.is_deficient)
    return "queue-card-deficient";
  return "queue-card-base";
}

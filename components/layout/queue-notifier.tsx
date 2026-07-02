"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { CaseSummary } from "@/lib/api";

const ROLE_FIELDS: Partial<Record<string, (keyof CaseSummary)[]>> = {
  REGISTRATION: ["registered_cases"],
  WARD: ["in_house_cases"],
  BILLING: ["discharged_cases"],
  CLAIMS: ["discharged_cases", "cases_in_pbef_preparation"],
  CLAIMS_SUPERVISOR: ["cases_for_completeness_check", "cases_for_final_review"],
  LIAISON: ["ready_for_transmittal_cases"],
  MONITORING: ["transmitted_cases"],
};

const ROLE_LABEL: Partial<Record<string, string>> = {
  REGISTRATION: "Registration",
  WARD: "Ward",
  BILLING: "Billing",
  CLAIMS: "Claims Preparation",
  CLAIMS_SUPERVISOR: "Claims Review",
  LIAISON: "Transmittal",
  MONITORING: "Monitoring",
};

function sumFields(
  summary: CaseSummary,
  fields: (keyof CaseSummary)[],
): number {
  return fields.reduce((acc, f) => acc + (summary[f] as number), 0);
}

export function QueueNotifier({ role }: { role: string | null }) {
  const prevCount = useRef<number | null>(null);

  useEffect(() => {
    if (!role) return;
    const roleKey = role;
    const fields = ROLE_FIELDS[roleKey];
    if (!fields) return;
    const roleFields = fields;

    async function poll() {
      try {
        const res = await fetch("/api/summary", { cache: "no-store" });
        if (!res.ok) return;
        const summary: CaseSummary = await res.json();
        const count = sumFields(summary, roleFields);
        if (prevCount.current !== null && count > prevCount.current) {
          const diff = count - prevCount.current;
          toast.info(
            `${diff} new case${diff > 1 ? "s" : ""} in your ${ROLE_LABEL[roleKey] ?? roleKey} queue`,
          );
        }
        prevCount.current = count;
      } catch {
        // Silent by design to avoid toast spam on transient failures.
      }
    }

    poll();
    const id = setInterval(poll, 60_000);
    return () => clearInterval(id);
  }, [role]);

  return null;
}

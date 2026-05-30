import type { CaseSummary } from "@/lib/api";
import type { MetricCard, RoleHero, RoleQueueCta } from "@/types/dashboard";

export function getRoleCards(role: string, s: CaseSummary): MetricCard[] {
  switch (role) {
    case "WARD":
      return [
        { label: "Awaiting Admission", value: s.registered_cases },
        { label: "Currently In-House", value: s.in_house_cases },
        { label: "Recently Discharged", value: s.discharged_cases },
        { label: "Active Claims", value: s.all_active_claims },
      ];
    case "REGISTRATION":
    case "BILLING":
      return [
        { label: "Registered Cases", value: s.registered_cases },
        { label: "In-House Patients", value: s.in_house_cases },
        { label: "Discharged Cases", value: s.discharged_cases },
        { label: "Active Claims", value: s.all_active_claims },
      ];
    case "CLAIMS":
      return [
        { label: "Awaiting PBEF Start", value: s.discharged_cases },
        { label: "PBEF In Progress", value: s.cases_in_pbef_preparation },
        { label: "For Scanning", value: s.cases_for_scanning },
        { label: "Deficient Cases", value: s.deficient_cases },
      ];
    case "CLAIMS_SUPERVISOR":
      return [
        {
          label: "For Completeness Check",
          value: s.cases_for_completeness_check,
        },
        { label: "For Final Review", value: s.cases_for_final_review },
        {
          label: "Ready for Transmittal",
          value: s.ready_for_transmittal_cases,
        },
        { label: "Deficient Cases", value: s.deficient_cases },
      ];
    case "LIAISON":
      return [
        {
          label: "Ready for Transmittal",
          value: s.ready_for_transmittal_cases,
        },
        { label: "Transmitted", value: s.transmitted_cases },
        { label: "Returned Claims", value: s.returned_claims },
        { label: "Active Claims", value: s.all_active_claims },
      ];
    case "MONITORING":
      return [
        { label: "Transmitted Claims", value: s.transmitted_cases },
        { label: "Returned / Deficient", value: s.returned_claims },
        { label: "Approved Claims", value: s.approved_claims },
        { label: "Paid / Collected", value: s.paid_collected_claims },
      ];
    default:
      return [
        { label: "Active Claims", value: s.all_active_claims },
        {
          label: "Ready For Transmittal",
          value: s.ready_for_transmittal_cases,
        },
        { label: "Returned Claims", value: s.returned_claims },
        { label: "Closed Claims", value: s.closed_claims },
      ];
  }
}

export function getRoleHero(role: string): RoleHero {
  switch (role) {
    case "WARD":
      return {
        title: "Ward workload.",
        subtitle: "Cases pending admission or discharge in your ward.",
      };
    case "REGISTRATION":
      return {
        title: "Case registration.",
        subtitle: "Register new patients and track admission readiness.",
      };
    case "BILLING":
      return {
        title: "Billing overview.",
        subtitle: "Track cases pending claims preparation.",
      };
    case "CLAIMS":
      return {
        title: "Claims preparation.",
        subtitle: "Cases waiting on PBEF, scanning, or document preparation.",
      };
    case "CLAIMS_SUPERVISOR":
      return {
        title: "Claims review.",
        subtitle: "Cases pending your completeness check or final review.",
      };
    case "LIAISON":
      return {
        title: "Transmittal queue.",
        subtitle: "Cases cleared and ready for submission to PhilHealth.",
      };
    case "MONITORING":
      return {
        title: "Monitoring status.",
        subtitle: "Track submitted claims and update PhilHealth statuses.",
      };
    default:
      return {
        title: "Daily claims command view.",
        subtitle: "High-level operations summary for active PhilHealth claims.",
      };
  }
}

const ROLE_QUEUE: Partial<Record<string, RoleQueueCta>> = {
  REGISTRATION: {
    href: "/queues/preparation",
    label: "Open Preparation Queue",
  },
  BILLING: { href: "/queues/preparation", label: "Open Preparation Queue" },
  WARD: { href: "/queues/preparation", label: "Open Preparation Queue" },
  CLAIMS: { href: "/queues/preparation", label: "Open Preparation Queue" },
  CLAIMS_SUPERVISOR: {
    href: "/queues/preparation",
    label: "Open Preparation Queue",
  },
  LIAISON: { href: "/queues/transmittal", label: "Open Transmittal Queue" },
  MONITORING: { href: "/queues/monitoring", label: "Open Monitoring Queue" },
};

export function getRoleQueueCta(role: string): RoleQueueCta | undefined {
  return ROLE_QUEUE[role];
}

import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SidebarNav } from "@/app/components/SidebarNav";
import { QueryParamToast } from "@/components/query-param-toast";
import {
  ApiError,
  type CaseSummary,
  getCurrentUser,
  getDashboardData,
} from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

type MetricCard = { label: string; value: number };

function getRoleCards(role: string, s: CaseSummary): MetricCard[] {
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

function getRoleHero(role: string): { title: string; subtitle: string } {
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

const ROLE_QUEUE: Partial<Record<string, { href: string; label: string }>> = {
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

export default async function Home() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);
    if (currentUser.is_superadmin) {
      redirect("/admin");
    }
    const { summary } = await getDashboardData(token);
    const hero = getRoleHero(currentUser.role);
    const cards = getRoleCards(currentUser.role, summary);
    const queueCta = ROLE_QUEUE[currentUser.role];

    return (
      <div className="mx-auto grid w-[min(1840px,calc(100vw-2rem))] grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-0 pt-[1.2rem] pb-[2.5rem] max-[1080px]:w-[min(100vw-1rem,100%)] max-[1080px]:grid-cols-1 max-[1080px]:pt-[0.85rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <Suspense>
          <QueryParamToast
            queryKey="error"
            title="Error"
            fallbackMessage="An error occurred."
            kind="error"
          />
          <QueryParamToast
            queryKey="notice"
            title="Success"
            fallbackMessage="Action completed."
            kind="success"
          />
        </Suspense>

        <SidebarNav user={currentUser} activePage="dashboard" />

        <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <section className="relative mb-[0.25rem] grid gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-[1.35rem] shadow-[var(--shadow)]">
            <div className="absolute right-[-6rem] bottom-[-6rem] h-56 w-56 rounded-full bg-[linear-gradient(135deg,rgba(201,109,69,0.18),rgba(217,164,65,0.12))]" />
            <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-stretch gap-4 max-[1080px]:grid-cols-1">
              <div className="animate-[revealUp_520ms_ease_both]">
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Dashboard
                </p>
                <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
                  {hero.title}
                </h1>
                <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
                  {hero.subtitle}
                </p>
                {queueCta && (
                  <Link
                    href={queueCta.href}
                    className="mt-3 inline-flex items-center rounded-[10px] border border-line bg-panel-soft px-4 py-2 text-[0.875rem] font-medium text-[var(--foreground)] transition-colors hover:border-success-border hover:bg-success-soft"
                  >
                    {queueCta.label} →
                  </Link>
                )}
              </div>
            </div>
          </section>

          <section className="mt-4">
            <div className="mb-[0.72rem] flex items-end justify-between">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Overview
                </p>
                <h2 className="mt-[0.2rem] mb-0 text-[1.35rem]">
                  Your current numbers
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-[0.65rem] max-[720px]:grid-cols-1">
              {cards.map((card) => (
                <article
                  key={card.label}
                  className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]"
                >
                  <span className="mb-[0.35rem] block text-[0.82rem] text-muted">
                    {card.label}
                  </span>
                  <strong className="text-[clamp(1.7rem,2.6vw,2.15rem)] leading-none">
                    {card.value}
                  </strong>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    );
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    return (
      <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <section className="relative grid grid-cols-1 gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-[1.35rem] shadow-[var(--shadow)]">
          <div className="absolute right-[-6rem] bottom-[-6rem] h-56 w-56 rounded-full bg-[linear-gradient(135deg,rgba(201,109,69,0.18),rgba(217,164,65,0.12))]" />
          <div className="flex items-start gap-4">
            <AlertCircle size={18} />
            <div>
              <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                Backend unavailable
              </p>
              <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
                Dashboard could not load backend data.
              </h1>
              <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
                Verify API connection and login state, then retry.
              </p>
              <p className="text-ink-soft">{message}</p>
            </div>
          </div>
        </section>
      </main>
    );
  }
}

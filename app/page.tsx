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
      <div className="dashboard-layout">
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

        <main className="dashboard-shell dashboard-content">
          <section className="hero-panel dashboard-hero">
            <div className="hero-panel-inner">
              <div className="hero-copy reveal-up">
                <p className="eyebrow">Dashboard</p>
                <h1>{hero.title}</h1>
                <p className="hero-description">{hero.subtitle}</p>
                {queueCta && (
                  <Link href={queueCta.href} className="hero-cta">
                    {queueCta.label} →
                  </Link>
                )}
              </div>
            </div>
          </section>

          <section className="section-block">
            <div className="section-head">
              <div>
                <p className="eyebrow">Overview</p>
                <h2>Your current numbers</h2>
              </div>
            </div>
            <div className="hero-metric-grid">
              {cards.map((card) => (
                <article
                  key={card.label}
                  className="metric-card !gap-0 !shadow-none"
                >
                  <span>{card.label}</span>
                  <strong>{card.value}</strong>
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
      <main className="dashboard-shell">
        <section className="hero-panel hero-panel-error">
          <div className="error-callout">
            <AlertCircle size={18} />
            <div>
              <p className="eyebrow">Backend unavailable</p>
              <h1>Dashboard could not load backend data.</h1>
              <p className="hero-description">
                Verify API connection and login state, then retry.
              </p>
              <p className="error-detail">{message}</p>
            </div>
          </div>
        </section>
      </main>
    );
  }
}

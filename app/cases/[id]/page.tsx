import { notFound, redirect } from "next/navigation";
import { SidebarNav } from "@/app/components/SidebarNav";
import { ApiError, getCaseDetail, getCurrentUser } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";
import { ActiveActionsPanel } from "./components/ActiveActionsPanel";
import { CaseHeader } from "./components/CaseHeader";
import { CaseSnapshot } from "./components/CaseSnapshot";
import { DetailCollapsible } from "./components/DetailCollapsible";
import { MilestonesCard } from "./components/MilestonesCard";
import { MonitoringCard } from "./components/MonitoringCard";
import { WorkflowCard } from "./components/WorkflowCard";
import { WorkflowStepper } from "./components/WorkflowStepper";

function copyFromQuery(value: string | undefined, fallback = "") {
  if (!value) return fallback;
  return decodeURIComponent(value.replace(/\+/g, " "));
}

export default async function CaseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const { id } = await params;
  const query = await searchParams;
  const noticeMessage = copyFromQuery(query.notice);
  const errorMessage = copyFromQuery(query.error);

  try {
    const currentUser = await getCurrentUser(token);
    const detail = await getCaseDetail(id, token);

    return (
      <div className="dashboard-layout">
        <SidebarNav user={currentUser} activePage="case-detail" />

        <main className="dashboard-shell dashboard-content case-detail-content">
          <CaseHeader detail={detail} />
          <WorkflowStepper detail={detail} />

          {noticeMessage && (
            <p className="status-message notice">{noticeMessage}</p>
          )}
          {errorMessage && (
            <p className="status-message error">{errorMessage}</p>
          )}

          <ActiveActionsPanel caseId={id} detail={detail} user={currentUser} />

          <section className="detail-grid">
            <CaseSnapshot detail={detail} />
            <WorkflowCard detail={detail} />
          </section>

          <section className="detail-grid">
            <MilestonesCard detail={detail} />
            <MonitoringCard detail={detail} />
          </section>

          <DetailCollapsible detail={detail} />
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
    notFound();
  }
}

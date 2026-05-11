import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { ApiError, getCaseDetail, getCurrentUser } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import {
  canAdmit,
  canClose,
  canCompletenessCheck,
  canDischarge,
  canFinalReviewReady,
  canFinalReviewStart,
  canMonitoringUpdate,
  canPbefComplete,
  canPbefStart,
  canReroute,
  canScanningComplete,
  canScanningStart,
  canTransmit,
} from "./lib";
import { ActionsPanel } from "./components/ActionsPanel";
import { CaseHeader } from "./components/CaseHeader";
import { CaseSnapshot } from "./components/CaseSnapshot";
import { DetailCollapsible } from "./components/DetailCollapsible";
import { MilestonesCard } from "./components/MilestonesCard";
import { MonitoringCard } from "./components/MonitoringCard";
import { QuickActionsPanel } from "./components/QuickActionsPanel";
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
    const [currentUser, detail] = await Promise.all([
      getCurrentUser(token),
      getCaseDetail(id, token),
    ]);

    const availableCount = [
      canAdmit(detail, currentUser),
      canDischarge(detail, currentUser),
      canPbefStart(detail, currentUser),
      canPbefComplete(detail, currentUser),
      canCompletenessCheck(detail, currentUser),
      canScanningStart(detail, currentUser),
      canScanningComplete(detail, currentUser),
      canFinalReviewStart(detail, currentUser),
      canFinalReviewReady(detail, currentUser),
      canTransmit(detail, currentUser),
      canMonitoringUpdate(detail, currentUser),
      canReroute(detail, currentUser),
      canClose(detail, currentUser),
    ].filter(Boolean).length;

    return (
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar reveal-up">
          <div className="sidebar-block">
            <p className="eyebrow">Transmittal Flow</p>
            <h2>Navigation</h2>
            <p className="meta-copy">
              Signed in as{" "}
              <strong>{currentUser.name || currentUser.username}</strong>
            </p>
          </div>
          <nav className="sidebar-nav" aria-label="Main navigation">
            <Link href="/" className="sidebar-link">
              Dashboard
            </Link>
            <Link href="/cases/new" className="sidebar-link">
              Create Case
            </Link>
            <Link href="/queues/preparation" className="sidebar-link">
              Queues
            </Link>
            <div className="sidebar-submenu">
              <Link href="/queues/preparation" className="sidebar-sublink">
                Preparation
              </Link>
              <Link href="/queues/transmittal" className="sidebar-sublink">
                Transmittal
              </Link>
              <Link href="/queues/monitoring" className="sidebar-sublink">
                Monitoring
              </Link>
            </div>
            {currentUser.role === "MANAGEMENT" && (
              <>
                <Link href="/management" className="sidebar-link">
                  Management
                </Link>
                <Link href="/users" className="sidebar-link">
                  Users
                </Link>
              </>
            )}
          </nav>
          <div className="sidebar-block sidebar-block-bottom">
            <span className="sidebar-link sidebar-link-active">
              Case Detail
            </span>
            <form action={logoutAction}>
              <button type="submit" className="logout-button">
                Sign out
              </button>
            </form>
          </div>
        </aside>

        <main className="dashboard-shell dashboard-content case-detail-content">
          <CaseHeader detail={detail} />
          <WorkflowStepper detail={detail} />

          {noticeMessage && (
            <p className="status-message notice">{noticeMessage}</p>
          )}
          {errorMessage && (
            <p className="status-message error">{errorMessage}</p>
          )}

          <QuickActionsPanel detail={detail} user={currentUser} />

          <ActionsPanel
            caseId={id}
            detail={detail}
            user={currentUser}
            availableCount={availableCount}
          />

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
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    notFound();
  }
}

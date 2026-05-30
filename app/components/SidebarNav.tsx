import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import type { AuthUser } from "@/lib/api";

export type ActivePage =
  | "dashboard"
  | "kanban"
  | "new-case"
  | "case-detail"
  | "search"
  | "queues-preparation"
  | "queues-transmittal"
  | "queues-monitoring"
  | "management"
  | "users"
  | "organizations";

// Roles that can see each queue in nav
const SHOWS_PREPARATION = [
  "REGISTRATION",
  "BILLING",
  "WARD",
  "CLAIMS",
  "CLAIMS_SUPERVISOR",
  "MANAGEMENT",
];
const SHOWS_TRANSMITTAL = ["LIAISON", "MONITORING", "MANAGEMENT"];
const SHOWS_MONITORING = ["MONITORING", "MANAGEMENT"];
const CAN_CREATE_CASE = ["REGISTRATION", "BILLING", "MANAGEMENT"];

function a(page: ActivePage, target: ActivePage) {
  return page === target ? " sidebar-link-active" : "";
}

export function SidebarNav({
  user,
  activePage,
}: {
  user: AuthUser;
  activePage: ActivePage;
}) {
  const role = user.role;
  const isManagement = role === "MANAGEMENT";
  const isSuperadmin = user.is_superadmin;

  const showPrep = SHOWS_PREPARATION.includes(role);
  const showTransmittal = SHOWS_TRANSMITTAL.includes(role);
  const showMonitoring = SHOWS_MONITORING.includes(role);
  const queueCount = [showPrep, showTransmittal, showMonitoring].filter(
    Boolean,
  ).length;
  const hasMultipleQueues = queueCount > 1;

  const primaryQueue = showPrep
    ? "/queues/preparation"
    : showTransmittal
      ? "/queues/transmittal"
      : "/queues/monitoring";

  const singleQueueLabel = showPrep
    ? "Preparation Queue"
    : showTransmittal
      ? "Transmittal Queue"
      : "Monitoring Queue";

  const queuesActive = activePage.startsWith("queues-")
    ? " sidebar-link-active"
    : "";
  const kanbanActive = a(activePage, "kanban");
  const dashboardHref = isSuperadmin ? "/admin" : "/";

  return (
    <aside className="dashboard-sidebar reveal-up">
      <div className="sidebar-block">
        <p className="eyebrow">Transmittal Flow</p>
        <h2>Navigation</h2>
        <p className="meta-copy">
          Signed in as <strong>{user.name || user.username}</strong>
        </p>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        <Link
          href={dashboardHref}
          className={`sidebar-link${a(activePage, "dashboard")}`}
        >
          Dashboard
        </Link>
        <Link
          href="/search"
          className={`sidebar-link${a(activePage, "search")}`}
        >
          Find Case
        </Link>

        {CAN_CREATE_CASE.includes(role) && !isSuperadmin && (
          <Link
            href="/cases/new"
            className={`sidebar-link${a(activePage, "new-case")}`}
          >
            Create Case
          </Link>
        )}

        {queueCount > 0 && (
          <>
            <Link href="/kanban" className={`sidebar-link${kanbanActive}`}>
              Kanban
            </Link>
            <Link
              href={primaryQueue}
              className={`sidebar-link${hasMultipleQueues ? queuesActive : a(activePage, `queues-${showPrep ? "preparation" : showTransmittal ? "transmittal" : "monitoring"}` as ActivePage)}`}
            >
              {hasMultipleQueues ? "Queues" : singleQueueLabel}
            </Link>
            {hasMultipleQueues && (
              <div className="sidebar-submenu">
                {showPrep && (
                  <Link
                    href="/queues/preparation"
                    className={`sidebar-sublink${a(activePage, "queues-preparation").replace("sidebar-link-active", "sidebar-sublink-active")}`}
                  >
                    Preparation
                  </Link>
                )}
                {showTransmittal && (
                  <Link
                    href="/queues/transmittal"
                    className={`sidebar-sublink${a(activePage, "queues-transmittal").replace("sidebar-link-active", "sidebar-sublink-active")}`}
                  >
                    Transmittal
                  </Link>
                )}
                {showMonitoring && (
                  <Link
                    href="/queues/monitoring"
                    className={`sidebar-sublink${a(activePage, "queues-monitoring").replace("sidebar-link-active", "sidebar-sublink-active")}`}
                  >
                    Monitoring
                  </Link>
                )}
              </div>
            )}
          </>
        )}

        {isManagement && (
          <>
            <Link
              href="/management"
              className={`sidebar-link${a(activePage, "management")}`}
            >
              Management
            </Link>
            {!isSuperadmin && (
              <Link
                href="/users"
                className={`sidebar-link${a(activePage, "users")}`}
              >
                Users
              </Link>
            )}
            {isSuperadmin && (
              <Link
                href="/admin/organizations"
                className={`sidebar-link${a(activePage, "organizations")}`}
              >
                Organizations
              </Link>
            )}
          </>
        )}
      </nav>

      <div className="sidebar-block sidebar-block-bottom">
        <form action={logoutAction}>
          <button type="submit" className="logout-button">
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}

import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/lib/api";
import { cn } from "@/lib/utils";

export type ActivePage =
  | "dashboard"
  | "kanban"
  | "case-detail"
  | "queues-preparation"
  | "queues-transmittal"
  | "queues-monitoring"
  | "management"
  | "users"
  | "organizations"
  | "requests";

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
function a(page: ActivePage, target: ActivePage) {
  return page === target;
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

  const queuesActive = activePage.startsWith("queues-");
  const kanbanActive = a(activePage, "kanban");
  const dashboardHref = isSuperadmin ? "/admin" : "/";

  const sidebarLinkClass = (isActive: boolean) =>
    cn("sidebar-link", isActive && "sidebar-link-active");

  const sidebarSubLinkClass = (isActive: boolean) =>
    cn("sidebar-sublink", isActive && "sidebar-sublink-active");

  return (
    <aside className="sticky top-4 grid gap-3 rounded-[24px] border border-line bg-sidebar p-[0.85rem] shadow-[var(--shadow)] [backdrop-filter:blur(14px)] max-[1080px]:static">
      <div>
        <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
          Transmittal Flow
        </p>
        <h2 className="mt-[0.22rem] mb-[0.35rem] text-[1.28rem]">Navigation</h2>
        <p className="text-[0.84rem] text-muted">
          Signed in as <strong>{user.name || user.username}</strong>
        </p>
      </div>

      <nav className="grid gap-[0.42rem]" aria-label="Main navigation">
        <Link
          href={dashboardHref}
          className={sidebarLinkClass(a(activePage, "dashboard"))}
        >
          Dashboard
        </Link>

        {queueCount > 0 && (
          <>
            <Link href="/kanban" className={sidebarLinkClass(kanbanActive)}>
              Kanban
            </Link>
            <Link
              href={primaryQueue}
              className={sidebarLinkClass(
                hasMultipleQueues
                  ? queuesActive
                  : a(
                      activePage,
                      `queues-${showPrep ? "preparation" : showTransmittal ? "transmittal" : "monitoring"}` as ActivePage,
                    ),
              )}
            >
              {hasMultipleQueues ? "Queues" : singleQueueLabel}
            </Link>
            {hasMultipleQueues && (
              <div className="mt-[0.15rem] mb-[0.3rem] grid gap-[0.35rem] border-l border-l-[var(--line)] pl-[0.6rem] [border-left-style:dashed]">
                {showPrep && (
                  <Link
                    href="/queues/preparation"
                    className={sidebarSubLinkClass(
                      a(activePage, "queues-preparation"),
                    )}
                  >
                    Preparation
                  </Link>
                )}
                {showTransmittal && (
                  <Link
                    href="/queues/transmittal"
                    className={sidebarSubLinkClass(
                      a(activePage, "queues-transmittal"),
                    )}
                  >
                    Transmittal
                  </Link>
                )}
                {showMonitoring && (
                  <Link
                    href="/queues/monitoring"
                    className={sidebarSubLinkClass(
                      a(activePage, "queues-monitoring"),
                    )}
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
              className={sidebarLinkClass(a(activePage, "management"))}
            >
              Management
            </Link>
            {!isSuperadmin && (
              <Link
                href="/users"
                className={sidebarLinkClass(a(activePage, "users"))}
              >
                Users
              </Link>
            )}
            {isSuperadmin && (
              <Link
                href="/admin/organizations"
                className={sidebarLinkClass(a(activePage, "organizations"))}
              >
                Organizations
              </Link>
            )}
          </>
        )}

        {isManagement && (
          <Link
            href="/requests"
            className={sidebarLinkClass(a(activePage, "requests"))}
          >
            Requests
          </Link>
        )}
      </nav>

      <div className="grid gap-2 border-t border-t-[var(--line)] pt-3 [border-top-style:dashed]">
        <form action={logoutAction}>
          <Button type="submit" variant="outline" className="signout-button">
            Sign out
          </Button>
        </form>
      </div>
    </aside>
  );
}

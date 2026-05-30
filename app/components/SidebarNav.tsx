import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import type { AuthUser } from "@/lib/api";
import { cn } from "@/lib/utils";

export type ActivePage =
  | "dashboard"
  | "kanban"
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
    cn(
      "inline-flex min-h-[2.45rem] items-center gap-[0.55rem] rounded-[10px] border border-line bg-panel-soft px-[0.62rem] py-[0.5rem] text-[0.86rem]",
      isActive &&
        "border-[rgba(88,115,79,0.42)] bg-[linear-gradient(135deg,rgba(88,115,79,0.18),rgba(217,164,65,0.22))]",
    );

  const sidebarSubLinkClass = (isActive: boolean) =>
    cn(
      "flex min-h-[2rem] w-full items-center rounded-[8px] border border-transparent px-[0.5rem] py-[0.35rem] text-[0.8rem] text-[color-mix(in_oklab,var(--foreground)_82%,black_18%)] hover:border-line hover:bg-[rgba(255,255,255,0.64)]",
      isActive &&
        "border-[rgba(88,115,79,0.42)] bg-[linear-gradient(135deg,rgba(88,115,79,0.12),rgba(217,164,65,0.14))]",
    );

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
        <Link
          href="/search"
          className={sidebarLinkClass(a(activePage, "search"))}
        >
          Find Case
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
      </nav>

      <div className="grid gap-2 border-t border-t-[var(--line)] pt-3 [border-top-style:dashed]">
        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-[0.45rem] rounded-full border border-line bg-[rgba(255,255,255,0.75)] px-[0.8rem] py-[0.5rem] text-inherit hover:-translate-y-px"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}

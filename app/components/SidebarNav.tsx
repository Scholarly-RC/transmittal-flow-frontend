import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import type { AuthUser } from "@/lib/api";
import { cn } from "@/lib/utils";
import { QueueNotifier } from "./QueueNotifier";

export type ActivePage =
  | "dashboard"
  | "workflow"
  | "operations"
  | "users"
  | "organizations"
  | "requests";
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
  const canAccessOperations = isManagement || isSuperadmin;
  const canAccessUsers = isManagement || isSuperadmin;
  const workflowActive = a(activePage, "workflow");
  const dashboardHref = isSuperadmin ? "/admin" : "/";

  const sidebarLinkClass = (isActive: boolean) =>
    cn("sidebar-link", isActive && "sidebar-link-active");

  return (
    <aside className="sticky top-4 grid gap-3 rounded-[24px] border border-line bg-sidebar p-[0.85rem] shadow-[var(--shadow)] [backdrop-filter:blur(14px)] max-[1080px]:static">
      <QueueNotifier role={role} />
      <div>
        <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
          Transmittal Flow
        </p>
        <h2 className="mt-[0.22rem] mb-[0.35rem] text-[1.28rem]">Navigation</h2>
        <p className="text-[0.84rem] text-muted">
          Signed in as <strong>{user.name || user.username}</strong>
        </p>
        {user.organization_name ? (
          <p className="text-[0.84rem] text-muted">
            Organization: <strong>{user.organization_name}</strong>
          </p>
        ) : null}
      </div>

      <nav className="grid gap-[0.42rem]" aria-label="Main navigation">
        <Link
          href={dashboardHref}
          className={sidebarLinkClass(a(activePage, "dashboard"))}
        >
          Dashboard
        </Link>

        <Link href="/workflow" className={sidebarLinkClass(workflowActive)}>
          Workflow
        </Link>

        {isSuperadmin && (
          <Link
            href="/admin/organizations"
            className={sidebarLinkClass(a(activePage, "organizations"))}
          >
            Organizations
          </Link>
        )}

        {canAccessOperations && (
          <>
            <Link
              href="/operations"
              className={sidebarLinkClass(a(activePage, "operations"))}
            >
              Operations
            </Link>
            {canAccessUsers && (
              <Link
                href="/users"
                className={sidebarLinkClass(a(activePage, "users"))}
              >
                Users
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

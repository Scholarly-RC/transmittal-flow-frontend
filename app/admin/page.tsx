import Link from "next/link";
import { redirect } from "next/navigation";
import { SidebarNav } from "@/app/components/SidebarNav";
import { ApiError, getCurrentUser, getOrganizations } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

export default async function SuperadminDashboardPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);
    if (!currentUser.is_superadmin) {
      redirect("/");
    }

    const { items: organizations } = await getOrganizations(token);
    const activeCount = organizations.filter((org) => org.is_active).length;
    const inactiveCount = organizations.length - activeCount;

    return (
      <div className="mx-auto grid w-[min(1840px,calc(100vw-2rem))] grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-0 pt-[1.2rem] pb-[2.5rem] max-[1080px]:w-[min(100vw-1rem,100%)] max-[1080px]:grid-cols-1 max-[1080px]:pt-[0.85rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <SidebarNav user={currentUser} activePage="dashboard" />

        <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <section className="relative mb-[0.25rem] grid gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-[1.35rem] shadow-[var(--shadow)]">
            <div className="absolute right-[-6rem] bottom-[-6rem] h-56 w-56 rounded-full bg-[linear-gradient(135deg,rgba(201,109,69,0.18),rgba(217,164,65,0.12))]" />
            <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-stretch gap-4 max-[1080px]:grid-cols-1">
              <div className="animate-[revealUp_520ms_ease_both]">
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Superadmin
                </p>
                <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
                  Platform dashboard.
                </h1>
                <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
                  Global organization status and platform administration.
                </p>
                <Link
                  href="/admin/organizations"
                  className="mt-3 inline-flex items-center rounded-[10px] border border-line bg-panel-soft px-4 py-2 text-[0.875rem] font-medium text-[var(--foreground)] transition-colors hover:border-success-border hover:bg-success-soft"
                >
                  Open Organization Management →
                </Link>
              </div>
            </div>
          </section>

          <section className="mt-4">
            <div className="grid grid-cols-2 gap-[0.65rem] max-[720px]:grid-cols-1">
              <article className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]">
                <span className="mb-[0.35rem] block text-[0.82rem] text-muted">
                  Total Organizations
                </span>
                <strong className="text-[clamp(1.7rem,2.6vw,2.15rem)] leading-none">
                  {organizations.length}
                </strong>
              </article>
              <article className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]">
                <span className="mb-[0.35rem] block text-[0.82rem] text-muted">
                  Active Organizations
                </span>
                <strong className="text-[clamp(1.7rem,2.6vw,2.15rem)] leading-none">
                  {activeCount}
                </strong>
              </article>
              <article className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]">
                <span className="mb-[0.35rem] block text-[0.82rem] text-muted">
                  Inactive Organizations
                </span>
                <strong className="text-[clamp(1.7rem,2.6vw,2.15rem)] leading-none text-[#9f2f4b]">
                  {inactiveCount}
                </strong>
              </article>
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
    throw error;
  }
}

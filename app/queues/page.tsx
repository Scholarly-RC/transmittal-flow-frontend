import Link from "next/link";
import { redirect } from "next/navigation";
import { SidebarNav } from "@/app/components/SidebarNav";
import { ApiError, getCurrentUser } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

export default async function QueuesIndexPage() {
  const token = await getAccessToken();
  if (!token) {
    redirect("/login");
  }

  try {
    const currentUser = await getCurrentUser(token);
    if (currentUser.is_superadmin) {
      redirect("/admin");
    }

    return (
      <div className="mx-auto grid w-[min(1840px,calc(100vw-2rem))] grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-0 pt-[1.2rem] pb-[2.5rem] max-[1080px]:w-[min(100vw-1rem,100%)] max-[1080px]:grid-cols-1 max-[1080px]:pt-[0.85rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <SidebarNav user={currentUser} activePage="queues-preparation" />
        <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <section className="mt-4">
            <div className="mb-[0.72rem] flex items-end justify-between">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Queues
                </p>
                <h1>Select a queue page</h1>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-[0.65rem] max-[720px]:grid-cols-1">
              <Link
                href="/queues/preparation"
                className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]"
              >
                <span className="mb-[0.35rem] block text-[0.82rem] text-muted">
                  Preparation Queue
                </span>
                <strong className="text-[clamp(1.7rem,2.6vw,2.15rem)] leading-none">
                  Open
                </strong>
              </Link>
              <Link
                href="/queues/transmittal"
                className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]"
              >
                <span className="mb-[0.35rem] block text-[0.82rem] text-muted">
                  Transmittal Queue
                </span>
                <strong className="text-[clamp(1.7rem,2.6vw,2.15rem)] leading-none">
                  Open
                </strong>
              </Link>
              <Link
                href="/queues/monitoring"
                className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]"
              >
                <span className="mb-[0.35rem] block text-[0.82rem] text-muted">
                  Monitoring Queue
                </span>
                <strong className="text-[clamp(1.7rem,2.6vw,2.15rem)] leading-none">
                  Open
                </strong>
              </Link>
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

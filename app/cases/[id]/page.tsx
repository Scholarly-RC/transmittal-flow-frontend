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
      <div className="mx-auto grid w-[min(1840px,calc(100vw-2rem))] grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-0 pt-[1.2rem] pb-[2.5rem] max-[1080px]:w-[min(100vw-1rem,100%)] max-[1080px]:grid-cols-1 max-[1080px]:pt-[0.85rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <SidebarNav user={currentUser} activePage="case-detail" />

        <main className="mx-auto grid w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] gap-[0.85rem] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <CaseHeader detail={detail} />
          <WorkflowStepper detail={detail} />

          {noticeMessage && (
            <p className="rounded-[10px] border border-[rgba(88,115,79,0.35)] bg-[rgba(88,115,79,0.12)] px-[0.75rem] py-[0.55rem] text-[0.84rem] text-[#355f42]">
              {noticeMessage}
            </p>
          )}
          {errorMessage && (
            <p className="rounded-[10px] border border-[rgba(186,79,93,0.35)] bg-[rgba(186,79,93,0.1)] px-[0.75rem] py-[0.55rem] text-[0.84rem] text-[#7b2430]">
              {errorMessage}
            </p>
          )}

          <ActiveActionsPanel caseId={id} detail={detail} user={currentUser} />

          <section className="mt-4 grid grid-cols-2 gap-[0.8rem] max-[1080px]:grid-cols-1">
            <CaseSnapshot detail={detail} />
            <WorkflowCard detail={detail} />
          </section>

          <section className="mt-4 grid grid-cols-2 gap-[0.8rem] max-[1080px]:grid-cols-1">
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

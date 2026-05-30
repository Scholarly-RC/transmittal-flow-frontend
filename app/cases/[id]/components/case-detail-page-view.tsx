import type { AuthUser, CaseDetail } from "@/lib/api";
import { ActiveActionsPanel } from "./ActiveActionsPanel";
import { CaseHeader } from "./CaseHeader";
import { CaseSnapshot } from "./CaseSnapshot";
import { DetailCollapsible } from "./DetailCollapsible";
import { MilestonesCard } from "./MilestonesCard";
import { MonitoringCard } from "./MonitoringCard";
import { WorkflowCard } from "./WorkflowCard";
import { WorkflowStepper } from "./WorkflowStepper";

type CaseDetailPageViewProps = {
  caseId: string;
  currentUser: AuthUser;
  detail: CaseDetail;
  noticeMessage: string;
  errorMessage: string;
};

export function CaseDetailPageView({
  caseId,
  currentUser,
  detail,
  noticeMessage,
  errorMessage,
}: CaseDetailPageViewProps) {
  return (
    <main className="mx-auto grid w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] gap-[0.85rem] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
      <CaseHeader detail={detail} />
      <WorkflowStepper detail={detail} />

      {noticeMessage && (
        <p className="state-success-soft rounded-[10px] border px-[0.75rem] py-[0.55rem] text-[0.84rem]">
          {noticeMessage}
        </p>
      )}
      {errorMessage && (
        <p className="state-error-soft rounded-[10px] border px-[0.75rem] py-[0.55rem] text-[0.84rem]">
          {errorMessage}
        </p>
      )}
      {detail.rollback_requests.length > 0 && (
        <section className="rounded-[14px] border border-line bg-panel-muted p-[0.8rem]">
          <p className="font-mono text-[0.72rem] tracking-[0.04em] text-muted uppercase">
            Rollback requests
          </p>
          <div className="mt-[0.5rem] flex flex-wrap gap-2">
            {detail.rollback_requests.slice(0, 5).map((request) => (
              <span
                key={request.id}
                className="inline-flex items-center rounded-full border border-line bg-panel-soft px-[0.6rem] py-[0.3rem] font-mono text-[0.68rem] tracking-[0.04em] uppercase"
              >
                {request.decision}: {request.from_main_status} -&gt;{" "}
                {request.to_main_status}
              </span>
            ))}
          </div>
        </section>
      )}

      <ActiveActionsPanel caseId={caseId} detail={detail} user={currentUser} />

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
  );
}

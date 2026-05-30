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

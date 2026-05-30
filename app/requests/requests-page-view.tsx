import Link from "next/link";
import {
  approveRollbackRequestAction,
  rejectRollbackRequestAction,
} from "@/app/actions/rollback-requests";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { RollbackRequest } from "@/lib/api";

export function RequestsPageView({
  requests,
  total,
}: {
  requests: RollbackRequest[];
  total: number;
}) {
  const formatRequestedAt = (value: string) =>
    new Date(value).toLocaleString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  return (
    <main className="w-full max-w-none px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:pt-[0.85rem]">
      <div className="mb-[0.72rem] flex items-end justify-between">
        <div>
          <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
            Requests
          </p>
          <h1 className="mt-[0.2rem] mb-0 text-[1.35rem]">Status rollbacks</h1>
        </div>
        <p className="text-[0.84rem] text-muted">{total} total</p>
      </div>
      <div className="w-full overflow-hidden rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)]">
        <Table className="w-full table-fixed border-collapse text-[0.88rem]">
          <colgroup>
            <col className="w-[9%]" />
            <col className="w-[16%]" />
            <col className="w-[9%]" />
            <col className="w-[24%]" />
            <col className="w-[14%]" />
            <col className="w-[10%]" />
            <col className="w-[18%]" />
          </colgroup>
          <TableHeader className="[&_tr]:border-line">
            <TableRow className="hover:bg-transparent">
              {[
                "Case",
                "Transition",
                "Requester",
                "Reason",
                "Requested",
                "Decision",
                "Actions",
              ].map((label) => (
                <TableHead
                  key={label}
                  className={[
                    "sticky top-0 z-10 h-auto border-b border-line bg-surface px-[0.55rem] py-[0.62rem] text-left font-mono text-[0.69rem] tracking-[0.04em] text-muted uppercase",
                    label === "Requester" || label === "Requested"
                      ? "max-[980px]:hidden"
                      : "",
                  ].join(" ")}
                >
                  {label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr]:border-line [&_tr:nth-child(even)]:bg-black/[0.015]">
            {requests.map((request) => (
              <TableRow key={request.id} className="hover:bg-black/[0.03]">
                <TableCell className="border-b border-line px-[0.55rem] py-[0.62rem] align-top text-[0.9rem] whitespace-normal break-words">
                  <Link
                    href={`/cases/${request.case_id}`}
                    className="underline underline-offset-2"
                  >
                    {request.case_id.slice(0, 8)}
                  </Link>
                </TableCell>
                <TableCell className="border-b border-line px-[0.55rem] py-[0.62rem] align-top text-[0.84rem] leading-snug whitespace-normal break-words">
                  <span className="block text-muted">
                    {request.from_main_status}
                  </span>
                  <span className="block font-medium">
                    {request.to_main_status}
                  </span>
                </TableCell>
                <TableCell className="border-b border-line px-[0.55rem] py-[0.62rem] align-top text-[0.82rem] tracking-[0.03em] whitespace-normal break-words max-[980px]:hidden">
                  {request.requested_by_role}
                </TableCell>
                <TableCell className="border-b border-line px-[0.55rem] py-[0.62rem] align-top text-[0.88rem] leading-snug whitespace-normal break-words">
                  {request.reason}
                </TableCell>
                <TableCell className="border-b border-line px-[0.55rem] py-[0.62rem] align-top text-[0.82rem] leading-snug whitespace-normal break-words max-[980px]:hidden">
                  {formatRequestedAt(request.requested_at)}
                </TableCell>
                <TableCell className="border-b border-line px-[0.55rem] py-[0.62rem] align-top whitespace-normal">
                  <span className="inline-flex rounded-full border border-line px-2 py-1 text-[0.72rem] leading-none tracking-[0.03em]">
                    {request.decision}
                  </span>
                </TableCell>
                <TableCell className="border-b border-line px-[0.55rem] py-[0.62rem] align-top whitespace-normal">
                  {request.decision === "PENDING" ? (
                    <div className="grid gap-1.5">
                      <div className="grid grid-cols-2 gap-1.5">
                        <form
                          action={approveRollbackRequestAction}
                          className="grid gap-1"
                        >
                          <Input
                            type="hidden"
                            name="request_id"
                            value={request.id}
                          />
                          <Input
                            name="decision_notes"
                            placeholder="Approve note"
                            className="input-soft h-8 w-full min-w-0"
                          />
                          <Button
                            className="btn-secondary-sm h-8 w-full"
                            type="submit"
                            variant="outline"
                          >
                            Approve
                          </Button>
                        </form>
                        <form
                          action={rejectRollbackRequestAction}
                          className="grid gap-1"
                        >
                          <Input
                            type="hidden"
                            name="request_id"
                            value={request.id}
                          />
                          <Input
                            name="decision_notes"
                            placeholder="Reject note"
                            className="input-soft h-8 w-full min-w-0"
                          />
                          <Button
                            className="btn-secondary-sm h-8 w-full"
                            type="submit"
                            variant="outline"
                          >
                            Reject
                          </Button>
                        </form>
                      </div>
                    </div>
                  ) : (
                    <details className="group max-w-full">
                      <summary className="cursor-pointer list-none text-[0.78rem] text-muted underline-offset-2 group-open:mb-1 group-open:underline">
                        {request.decision_notes ? "View notes" : "No notes"}
                      </summary>
                      {request.decision_notes ? (
                        <p className="rounded-md border border-line bg-black/[0.02] px-2 py-1.5 text-[0.8rem] leading-snug break-words">
                          {request.decision_notes}
                        </p>
                      ) : null}
                    </details>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </main>
  );
}

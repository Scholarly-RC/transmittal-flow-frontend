import { Clock3 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { QueueResponse } from "@/lib/api";
import { OWNER_OPTIONS, QUEUE_META, type QueueSlug, queueTone } from "../lib";

type QueuePageViewProps = {
  queueSlug: QueueSlug;
  queueData: QueueResponse;
  filters: {
    search?: string;
    owner?: string;
    sort: "days_in_stage" | "last_updated_at";
    order: "asc" | "desc";
    limit: number;
  };
};

export function QueuePageView({
  queueSlug,
  queueData,
  filters,
}: QueuePageViewProps) {
  const queueMeta = QUEUE_META[queueSlug];

  return (
    <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
      <section className="mt-4">
        <div className="mb-[0.72rem] flex items-end justify-between">
          <div>
            <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
              Operational Queue
            </p>
            <h1>{queueMeta.title}</h1>
            <p className="text-[0.84rem] text-muted">{queueMeta.description}</p>
          </div>
        </div>

        <section className="grid gap-[0.45rem] rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] animate-[revealUp_520ms_ease_both] max-[720px]:rounded-[22px]">
          <div className="mb-[0.2rem] flex items-start gap-[0.8rem]">
            <span
              className="mt-[0.18rem] inline-flex h-6 w-6 items-center justify-center text-ink-soft"
              aria-hidden="true"
            >
              <Clock3 size={20} strokeWidth={2.2} />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="mt-[0.2rem] mb-0 text-[1.35rem]">
                {queueMeta.title}
              </h3>
              <p className="mt-[0.25rem] text-[0.92rem] text-ink-soft">
                {queueMeta.description}
              </p>
            </div>
          </div>

          <details className="queue-filter-shell mb-[0.72rem]" open>
            <summary className="cursor-pointer list-none border-b border-b-transparent px-[0.75rem] py-[0.62rem] font-mono text-[0.76rem] text-muted uppercase [&::-webkit-details-marker]:hidden">
              Filters
            </summary>
            <form
              className="grid gap-[0.42rem] p-[0.52rem]"
              aria-label={`${queueMeta.title} filters`}
            >
              <div className="grid grid-cols-2 items-center gap-[0.4rem] [grid-template-areas:'search_search''owner_sort''order_limit'] max-[1080px]:grid-cols-1 max-[1080px]:[grid-template-areas:'search''owner''sort''order''limit']">
                <Input
                  type="search"
                  name="q"
                  defaultValue={filters.search ?? ""}
                  placeholder="Search case / patient"
                  aria-label={`${queueMeta.title} search`}
                  className="h-[2.15rem] [grid-area:search]"
                />
                <Select name="owner" defaultValue={filters.owner ?? ""}>
                  <SelectTrigger
                    aria-label={`${queueMeta.title} owner`}
                    className="queue-filter-select h-[2.15rem] w-full [grid-area:owner]"
                  >
                    <SelectValue placeholder="All owners" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All owners</SelectItem>
                    {OWNER_OPTIONS.map((owner) => (
                      <SelectItem key={owner} value={owner}>
                        {owner}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select name="sort" defaultValue={filters.sort}>
                  <SelectTrigger
                    aria-label={`${queueMeta.title} sort`}
                    className="queue-filter-select h-[2.15rem] w-full [grid-area:sort]"
                  >
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="days_in_stage">Days in stage</SelectItem>
                    <SelectItem value="last_updated_at">
                      Last updated
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Select name="order" defaultValue={filters.order}>
                  <SelectTrigger
                    aria-label={`${queueMeta.title} order`}
                    className="queue-filter-select h-[2.15rem] w-full [grid-area:order]"
                  >
                    <SelectValue placeholder="Order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desc">Descending</SelectItem>
                    <SelectItem value="asc">Ascending</SelectItem>
                  </SelectContent>
                </Select>
                <Select name="limit" defaultValue={String(filters.limit)}>
                  <SelectTrigger
                    aria-label={`${queueMeta.title} limit`}
                    className="queue-filter-select h-[2.15rem] w-full [grid-area:limit]"
                  >
                    <SelectValue placeholder="Rows" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 rows</SelectItem>
                    <SelectItem value="8">8 rows</SelectItem>
                    <SelectItem value="12">12 rows</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-[0.4rem] max-[720px]:grid max-[720px]:grid-cols-2">
                <Button type="submit" size="sm" className="queue-filter-submit">
                  Apply
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="queue-filter-reset"
                >
                  <Link href={queueMeta.path}>Reset</Link>
                </Button>
              </div>
            </form>
          </details>

          <div className="grid gap-[0.6rem]">
            {queueData.items.length === 0 ? (
              <div className="panel-card">No cases in this queue.</div>
            ) : (
              queueData.items.map((item) => (
                <Link
                  key={item.id}
                  href={`/cases/${item.case_id}`}
                  className={queueTone(item)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                      {item.case_number}
                    </span>
                    <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                      {item.sub_status || item.main_status}
                    </span>
                  </div>
                  <strong>{item.patient_name}</strong>
                  <p className="mt-[0.45rem] text-ink-soft">
                    {item.pending_action}
                  </p>
                  <div className="mt-[0.62rem] flex items-center justify-between gap-3 text-[0.82rem] text-muted">
                    <span>{item.owner}</span>
                    <span>{item.days_in_stage}d in stage</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

import { Clock3 } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { type ActivePage, SidebarNav } from "@/app/components/SidebarNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, getCurrentUser, getQueue, type QueueItem } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

type QueueSlug = "preparation" | "transmittal" | "monitoring";
type QueueQueryParams = Record<string, string | string[] | undefined>;

const OWNER_OPTIONS = [
  "REGISTRATION",
  "WARD",
  "BILLING",
  "CLAIMS",
  "CLAIMS_SUPERVISOR",
  "LIAISON",
  "MONITORING",
  "MANAGEMENT",
] as const;

const QUEUE_META: Record<
  QueueSlug,
  { title: string; description: string; path: string }
> = {
  preparation: {
    title: "Preparation Queue",
    description: "Cases requiring claims preparation or correction action.",
    path: "/queues/preparation",
  },
  transmittal: {
    title: "Transmittal Queue",
    description:
      "Cases cleared for submission and awaiting transmittal activity.",
    path: "/queues/transmittal",
  },
  monitoring: {
    title: "Monitoring Queue",
    description:
      "Submitted claims pending PHIC status, payment, or closure updates.",
    path: "/queues/monitoring",
  },
};

function firstValue(input: string | string[] | undefined) {
  if (Array.isArray(input)) return input[0];
  return input;
}

function normalizeLimit(limitRaw: string | undefined) {
  const parsed = limitRaw ? Number(limitRaw) : 8;
  return Number.isFinite(parsed) && parsed >= 1 && parsed <= 50 ? parsed : 8;
}

function queueTone(item: QueueItem) {
  if (item.is_returned)
    return "panel-card border-[rgba(186,79,93,0.35)] bg-[rgba(255,240,242,0.92)] transition-[transform,box-shadow] duration-180 ease-in hover:-translate-y-[2px] hover:shadow-[0_14px_30px_rgba(43,25,9,0.08)]";
  if (item.has_deficiency_flag || item.is_deficient)
    return "panel-card border-[rgba(201,109,69,0.35)] bg-[rgba(255,243,235,0.92)] transition-[transform,box-shadow] duration-180 ease-in hover:-translate-y-[2px] hover:shadow-[0_14px_30px_rgba(43,25,9,0.08)]";
  return "panel-card transition-[transform,box-shadow] duration-180 ease-in hover:-translate-y-[2px] hover:shadow-[0_14px_30px_rgba(43,25,9,0.08)]";
}

export default async function QueuePage({
  params,
  searchParams,
}: {
  params: Promise<{ queue: string }>;
  searchParams: Promise<QueueQueryParams>;
}) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const { queue } = await params;
  if (!(queue in QUEUE_META)) notFound();

  const queueSlug = queue as QueueSlug;
  const queueMeta = QUEUE_META[queueSlug];
  const query = await searchParams;

  try {
    const currentUser = await getCurrentUser(token);

    const explicitOwner = firstValue(query.owner)?.trim();
    const defaultOwner =
      !explicitOwner && currentUser.role !== "MANAGEMENT"
        ? currentUser.role
        : undefined;

    const sort =
      firstValue(query.sort) === "last_updated_at"
        ? ("last_updated_at" as const)
        : ("days_in_stage" as const);
    const order =
      firstValue(query.order) === "asc" ? ("asc" as const) : ("desc" as const);

    const filters = {
      search: firstValue(query.q)?.trim() || undefined,
      owner: explicitOwner || defaultOwner,
      sort,
      order,
      limit: normalizeLimit(firstValue(query.limit)),
    };

    const queueData = await getQueue(queueSlug, token, filters);

    return (
      <div className="mx-auto grid w-[min(1840px,calc(100vw-2rem))] grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-0 pt-[1.2rem] pb-[2.5rem] max-[1080px]:w-[min(100vw-1rem,100%)] max-[1080px]:grid-cols-1 max-[1080px]:pt-[0.85rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <SidebarNav
          user={currentUser}
          activePage={`queues-${queueSlug}` as ActivePage}
        />

        <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <section className="mt-4">
            <div className="mb-[0.72rem] flex items-end justify-between">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Operational Queue
                </p>
                <h1>{queueMeta.title}</h1>
                <p className="text-[0.84rem] text-muted">
                  {queueMeta.description}
                </p>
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

              <details
                className="mb-[0.72rem] rounded-[14px] border border-line bg-[rgba(255,255,255,0.56)]"
                open
              >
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
                    <select
                      name="owner"
                      defaultValue={filters.owner ?? ""}
                      aria-label={`${queueMeta.title} owner`}
                      className="h-[2.15rem] appearance-none rounded-[10px] border border-line bg-[rgba(255,255,255,0.8)] px-[0.6rem] text-[0.8rem] [grid-area:owner]"
                    >
                      <option value="">All owners</option>
                      {OWNER_OPTIONS.map((owner) => (
                        <option key={owner} value={owner}>
                          {owner}
                        </option>
                      ))}
                    </select>
                    <select
                      name="sort"
                      defaultValue={filters.sort}
                      aria-label={`${queueMeta.title} sort`}
                      className="h-[2.15rem] appearance-none rounded-[10px] border border-line bg-[rgba(255,255,255,0.8)] px-[0.6rem] text-[0.8rem] [grid-area:sort]"
                    >
                      <option value="days_in_stage">Days in stage</option>
                      <option value="last_updated_at">Last updated</option>
                    </select>
                    <select
                      name="order"
                      defaultValue={filters.order}
                      aria-label={`${queueMeta.title} order`}
                      className="h-[2.15rem] appearance-none rounded-[10px] border border-line bg-[rgba(255,255,255,0.8)] px-[0.6rem] text-[0.8rem] [grid-area:order]"
                    >
                      <option value="desc">Descending</option>
                      <option value="asc">Ascending</option>
                    </select>
                    <select
                      name="limit"
                      defaultValue={String(filters.limit)}
                      aria-label={`${queueMeta.title} limit`}
                      className="h-[2.15rem] appearance-none rounded-[10px] border border-line bg-[rgba(255,255,255,0.8)] px-[0.6rem] text-[0.8rem] [grid-area:limit]"
                    >
                      <option value="5">5 rows</option>
                      <option value="8">8 rows</option>
                      <option value="12">12 rows</option>
                    </select>
                  </div>

                  <div className="flex justify-end gap-[0.4rem] max-[720px]:grid max-[720px]:grid-cols-2">
                    <Button
                      type="submit"
                      size="sm"
                      className="h-[2.15rem] rounded-[10px] border border-[rgba(88,115,79,0.45)] bg-[linear-gradient(135deg,#4f6b46,#6b885f)] px-[0.6rem] text-[0.8rem] text-white"
                    >
                      Apply
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-[2.15rem] rounded-[10px] border border-line bg-[rgba(255,255,255,0.82)] px-[0.6rem] text-[0.8rem] text-ink-soft"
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

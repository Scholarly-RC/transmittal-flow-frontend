import { notFound, redirect } from "next/navigation";
import { type ActivePage, SidebarNav } from "@/app/components/SidebarNav";
import { ApiError, getCurrentUser, getQueue } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";
import { QueuePageView } from "./components/queue-page-view";
import {
  firstValue,
  normalizeLimit,
  QUEUE_META,
  type QueueQueryParams,
  type QueueSlug,
} from "./lib";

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
        <QueuePageView
          queueSlug={queueSlug}
          queueData={queueData}
          filters={filters}
        />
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

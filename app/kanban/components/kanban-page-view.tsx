import type { AuthUser } from "@/lib/api";
import type { KanbanCard } from "../types";
import { KanbanBoardClient } from "./KanbanBoardClient";

type KanbanPageViewProps = {
  currentUser: AuthUser;
  cards: KanbanCard[];
  search: string;
  loadMore: {
    pageSize: number;
    preparation: { total: number; shown: number; limit: number };
    transmittal: { total: number; shown: number; limit: number };
    monitoring: { total: number; shown: number; limit: number };
  };
};

export function KanbanPageView({
  currentUser,
  cards,
  search,
  loadMore,
}: KanbanPageViewProps) {
  return (
    <main className="-mt-4 w-full min-w-0 px-0 pt-0 pb-[2.5rem] max-[1080px]:mt-0">
      <section>
        <KanbanBoardClient
          user={currentUser}
          initialCards={cards}
          initialSearch={search}
          loadMore={loadMore}
        />
      </section>
    </main>
  );
}

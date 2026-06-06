import type { AuthUser, Organization } from "@/lib/api";
import type { KanbanCard } from "../types";
import { KanbanBoardClient } from "./KanbanBoardClient";

type KanbanPageViewProps = {
  currentUser: AuthUser;
  cards: KanbanCard[];
  search: string;
  organizations: Organization[];
  selectedOrganizationId?: string;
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
  organizations,
  selectedOrganizationId,
  loadMore,
}: KanbanPageViewProps) {
  return (
    <main className="w-full min-w-0 px-0 pt-4 pb-[2.5rem] max-[1080px]:pt-0">
      <section>
        <KanbanBoardClient
          user={currentUser}
          initialCards={cards}
          initialSearch={search}
          organizations={organizations}
          initialOrganizationId={selectedOrganizationId}
          loadMore={loadMore}
        />
      </section>
    </main>
  );
}

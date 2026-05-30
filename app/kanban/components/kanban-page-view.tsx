import type { AuthUser } from "@/lib/api";
import type { KanbanCard } from "../types";
import { KanbanBoardClient } from "./KanbanBoardClient";

type KanbanPageViewProps = {
  currentUser: AuthUser;
  cards: KanbanCard[];
};

export function KanbanPageView({ currentUser, cards }: KanbanPageViewProps) {
  return (
    <main className="w-full min-w-0 px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:pt-[0.85rem]">
      <section className="mt-4">
        <KanbanBoardClient user={currentUser} initialCards={cards} />
      </section>
    </main>
  );
}

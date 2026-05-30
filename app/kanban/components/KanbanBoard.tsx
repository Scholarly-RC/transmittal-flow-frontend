"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CirclePlus } from "lucide-react";
import { memo, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { transitionCaseOnKanbanAction } from "@/app/actions/kanban";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Input } from "@/components/ui/input";
import type { AuthUser } from "@/lib/api";
import {
  buildTransitionPayload,
  getTransitionConfig,
  KANBAN_COLUMNS,
  KANBAN_GROUPS,
} from "../lib";
import type {
  KanbanCard,
  KanbanColumnKey,
  KanbanGroupKey,
  KanbanTransitionRequest,
} from "../types";

type PendingTransition = {
  card: KanbanCard;
  from: KanbanColumnKey;
  to: KanbanColumnKey;
};

const SortableCard = memo(function SortableCard({
  card,
}: {
  card: KanbanCard;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.cardId });

  function showTemporaryAction(label: string) {
    toast(`Temporary action: ${label}`, {
      description: `${card.caseNumber} (${card.patientName})`,
    });
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <article
          ref={setNodeRef}
          style={{ transform: CSS.Transform.toString(transform), transition }}
          className={`grid cursor-grab gap-[0.4rem] rounded-[14px] border border-line border-l-[4px] bg-card p-[0.45rem] active:cursor-grabbing${isDragging ? " opacity-70" : ""}${
            card.isReturned
              ? " border-l-[color-mix(in_oklab,var(--destructive)_80%,var(--border)_20%)] border-[color-mix(in_oklab,var(--destructive)_48%,var(--border)_52%)]"
              : card.hasDeficiency
                ? " border-l-[color-mix(in_oklab,#e49b20_82%,var(--border)_18%)] border-[color-mix(in_oklab,#e49b20_45%,var(--border)_55%)]"
                : " border-l-[color-mix(in_oklab,#618e5f_82%,var(--border)_18%)]"
          }`}
          aria-label={`Drag case ${card.caseNumber}`}
          draggable={false}
          onDragStart={(event) => event.preventDefault()}
          {...attributes}
          {...listeners}
        >
          <div className="grid min-w-0 gap-[0.4rem]">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                {card.caseNumber}
              </span>
              <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                {card.columnKey}
              </span>
            </div>
            <strong className="truncate">{card.patientName}</strong>
            <p className="mt-[0.45rem] line-clamp-2 text-ink-soft">
              {card.pendingAction}
            </p>
            <div className="mt-[0.62rem] flex items-center justify-between gap-3 text-[0.82rem] text-muted">
              <span>{card.owner}</span>
              <span>{card.daysInStage}d in stage</span>
            </div>
          </div>
        </article>
      </ContextMenuTrigger>
      <ContextMenuContent className="bg-surface-strong opacity-100">
        <ContextMenuLabel>Case actions (temporary)</ContextMenuLabel>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => showTemporaryAction("Open case")}>
          Open case
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => showTemporaryAction("Assign owner")}>
          Assign owner
        </ContextMenuItem>
        <ContextMenuItem
          onSelect={() => showTemporaryAction("Mark as priority")}
        >
          Mark as priority
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem
          variant="destructive"
          onSelect={() => showTemporaryAction("Remove from queue")}
        >
          Remove from queue
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
});

function KanbanColumn({
  title,
  columnKey,
  groupKey,
  cards,
  showDropIndicator = false,
  dropBeforeCardId = null,
}: {
  title: string;
  columnKey: KanbanColumnKey;
  groupKey: KanbanGroupKey;
  cards: KanbanCard[];
  showDropIndicator?: boolean;
  dropBeforeCardId?: string | null;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `column:${columnKey}` });
  const cardIds = useMemo(() => cards.map((card) => card.cardId), [cards]);
  const laneTone =
    groupKey === "pre_claims"
      ? "bg-[color-mix(in_oklab,#eee0bb_74%,var(--background)_26%)]"
      : groupKey === "claims_preparation"
        ? "bg-[color-mix(in_oklab,#d7e7cc_70%,var(--background)_30%)]"
        : groupKey === "transmittal"
          ? "bg-[color-mix(in_oklab,#d2e7e7_70%,var(--background)_30%)]"
          : "bg-[color-mix(in_oklab,#e8dacb_72%,var(--background)_28%)]";

  return (
    <section
      className={`grid self-start min-h-[220px] min-w-0 overflow-hidden rounded-[18px] border border-line ${laneTone} shadow-[0_8px_22px_color-mix(in_oklab,black_7%,transparent_93%)]`}
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-[color-mix(in_oklab,var(--muted)_58%,transparent_42%)] px-[0.8rem] py-[0.72rem] [backdrop-filter:blur(4px)]">
        <h3>{title}</h3>
        <span className="rounded-full border border-line bg-[color-mix(in_oklab,var(--background)_86%,transparent_14%)] px-[0.5rem] py-[0.06rem] text-[0.76rem]">
          {cards.length}
        </span>
      </header>
      <div
        ref={setNodeRef}
        className={`m-[0.55rem] grid min-h-[170px] min-w-0 content-start gap-[0.55rem] rounded-[12px] bg-[color-mix(in_oklab,var(--background)_88%,transparent_12%)] p-[0.65rem] transition-[box-shadow,background-color] duration-150${isOver ? " bg-[color-mix(in_oklab,var(--background)_68%,var(--ring)_32%)] shadow-[0_0_0_2px_var(--ring),0_14px_32px_color-mix(in_oklab,var(--ring)_18%,transparent_82%)]" : ""}`}
      >
        {showDropIndicator && (
          <div className="flex items-center justify-center rounded-[11px] border border-[color-mix(in_oklab,var(--ring)_38%,var(--line)_62%)] bg-[linear-gradient(120deg,color-mix(in_oklab,var(--ring)_10%,var(--background)_90%),color-mix(in_oklab,var(--ring)_6%,var(--background)_94%))] px-[0.62rem] py-[0.42rem] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--ring)_12%,transparent_88%),0_4px_12px_color-mix(in_oklab,var(--ring)_8%,transparent_92%)]">
            <CirclePlus
              aria-hidden="true"
              className="size-5 text-[color-mix(in_oklab,var(--ring)_74%,var(--muted-foreground)_26%)]"
              strokeWidth={2.2}
            />
          </div>
        )}
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <div key={card.cardId}>
              {dropBeforeCardId === card.cardId && (
                <div className="mb-[0.34rem] h-[3px] w-full rounded-full bg-[var(--ring)] shadow-[0_0_0_1px_color-mix(in_oklab,var(--ring)_45%,transparent_55%),0_0_16px_color-mix(in_oklab,var(--ring)_42%,transparent_58%)]" />
              )}
              <SortableCard card={card} />
            </div>
          ))}
        </SortableContext>
        {dropBeforeCardId === null && showDropIndicator && cards.length > 0 && (
          <div className="h-[3px] w-full rounded-full bg-[var(--ring)] shadow-[0_0_0_1px_color-mix(in_oklab,var(--ring)_45%,transparent_55%),0_0_16px_color-mix(in_oklab,var(--ring)_42%,transparent_58%)]" />
        )}
      </div>
    </section>
  );
}

function buildPayload(formData: FormData, transition: PendingTransition) {
  const request: KanbanTransitionRequest = {
    caseId: transition.card.caseId,
    from: transition.from,
    to: transition.to,
    payload: Object.fromEntries(formData.entries()) as Record<string, string>,
  };
  return buildTransitionPayload(request);
}

export function KanbanBoard({
  user,
  initialCards,
}: {
  user: AuthUser;
  initialCards: KanbanCard[];
}) {
  const [activeGroup, setActiveGroup] = useState<"all" | KanbanGroupKey>("all");
  const [cards, setCards] = useState(initialCards);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [overColumnKey, setOverColumnKey] = useState<KanbanColumnKey | null>(
    null,
  );
  const [overCardId, setOverCardId] = useState<string | null>(null);
  const [pendingTransition, setPendingTransition] =
    useState<PendingTransition | null>(null);
  const [isSubmitting, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 4,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const cardsById = useMemo(
    () =>
      Object.fromEntries(cards.map((card) => [card.cardId, card])) as Record<
        string,
        KanbanCard
      >,
    [cards],
  );

  const grouped = useMemo(() => {
    return KANBAN_COLUMNS.map((column) => ({
      ...column,
      cards: cards.filter((card) => card.columnKey === column.key),
    }));
  }, [cards]);

  const visibleGroups =
    activeGroup === "all"
      ? KANBAN_GROUPS
      : KANBAN_GROUPS.filter((group) => group.key === activeGroup);

  function resolveDropTarget(overId: string): KanbanColumnKey | null {
    if (overId.startsWith("column:")) {
      return overId.replace("column:", "") as KanbanColumnKey;
    }
    const overCard = cardsById[overId];
    if (overCard) return overCard.columnKey;
    return null;
  }

  function applyTransition(cardId: string, to: KanbanColumnKey) {
    setCards((prev) =>
      prev.map((item) =>
        item.cardId === cardId ? { ...item, columnKey: to } : item,
      ),
    );
  }

  async function runTransition(
    transition: PendingTransition,
    payload: Record<string, string>,
  ) {
    const result = await transitionCaseOnKanbanAction(
      transition.card.caseId,
      transition.from,
      transition.to,
      payload,
    );

    if (!result.ok) {
      toast.error("Transition failed", { description: result.message });
      return;
    }

    applyTransition(transition.card.cardId, transition.to);
    toast.success("Transition complete", { description: result.message });
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveCardId(null);
    setOverColumnKey(null);
    setOverCardId(null);
    const { active, over } = event;
    if (!over) return;

    const activeCard = cardsById[String(active.id)];
    if (!activeCard) return;

    const from = activeCard.columnKey;
    const to = resolveDropTarget(String(over.id));
    if (!to || to === from) {
      const fromColumnCards = cards.filter((item) => item.columnKey === from);
      const oldIndex = fromColumnCards.findIndex(
        (item) => item.cardId === String(active.id),
      );
      const overCard = cardsById[String(over.id)];
      const newIndex = overCard
        ? fromColumnCards.findIndex((item) => item.cardId === overCard.cardId)
        : oldIndex;

      if (oldIndex >= 0 && newIndex >= 0 && oldIndex !== newIndex) {
        const reordered = arrayMove(fromColumnCards, oldIndex, newIndex);
        const keep = cards.filter((item) => item.columnKey !== from);
        setCards([...keep, ...reordered]);
      }
      return;
    }

    const transition = getTransitionConfig(user, from, to);
    if (!transition.allowed) {
      toast.error("Invalid transition", { description: transition.reason });
      return;
    }

    const next: PendingTransition = { card: activeCard, from, to };

    if (transition.formKind) {
      setPendingTransition(next);
      return;
    }

    startTransition(() => {
      void runTransition(next, {
        case_id: activeCard.caseId,
      });
    });
  }

  function onDragStart(event: DragStartEvent) {
    setActiveCardId(String(event.active.id));
  }

  function onDragOver(overId: string | null) {
    if (!overId) {
      setOverColumnKey(null);
      setOverCardId(null);
      return;
    }
    setOverColumnKey(resolveDropTarget(overId));
    if (overId.startsWith("column:")) {
      setOverCardId(null);
      return;
    }
    setOverCardId(cardsById[overId] ? overId : null);
  }

  function submitGatedTransition(formData: FormData) {
    if (!pendingTransition) return;
    const payload = buildPayload(formData, pendingTransition);

    startTransition(() => {
      void runTransition(pendingTransition, payload).then(() => {
        setPendingTransition(null);
      });
    });
  }

  const pendingKind = pendingTransition
    ? getTransitionConfig(user, pendingTransition.from, pendingTransition.to)
    : null;

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onDragStart}
        onDragOver={(event) =>
          onDragOver(event.over ? String(event.over.id) : null)
        }
        onDragEnd={onDragEnd}
        onDragCancel={() => {
          setActiveCardId(null);
          setOverColumnKey(null);
          setOverCardId(null);
        }}
      >
        <div
          className="mb-[0.85rem] flex flex-wrap gap-2"
          role="tablist"
          aria-label="Kanban groups"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeGroup === "all"}
            className={`rounded-full border px-[0.8rem] py-[0.35rem] text-[0.82rem] ${activeGroup === "all" ? "border-foreground bg-foreground text-white" : "border-line bg-transparent text-foreground"}`}
            onClick={() => setActiveGroup("all")}
          >
            All
          </button>
          {KANBAN_GROUPS.map((group) => (
            <button
              key={group.key}
              type="button"
              role="tab"
              aria-selected={activeGroup === group.key}
              className={`rounded-full border px-[0.8rem] py-[0.35rem] text-[0.82rem] ${activeGroup === group.key ? "border-foreground bg-foreground text-white" : "border-line bg-transparent text-foreground"}`}
              onClick={() => setActiveGroup(group.key)}
            >
              {group.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4">
          {visibleGroups.map((group, index) => (
            <div key={group.key} className="grid gap-[0.6rem]">
              {index > 0 && (
                <hr className="mt-[0.4rem] mb-[0.8rem] h-[2px] w-full border-0 bg-line" />
              )}
              <section className="grid gap-[0.6rem]">
                <h2 className="m-0 p-0 text-[0.9rem] tracking-[0.02em]">
                  {group.label}
                </h2>
                <div className="grid grid-cols-3 items-start gap-[0.8rem]">
                  {grouped
                    .filter((column) => column.group === group.key)
                    .map((column) => (
                      <KanbanColumn
                        key={column.key}
                        title={column.label}
                        columnKey={column.key}
                        groupKey={column.group}
                        cards={column.cards}
                        showDropIndicator={
                          activeCardId !== null && overColumnKey === column.key
                        }
                        dropBeforeCardId={
                          activeCardId !== null && overColumnKey === column.key
                            ? overCardId
                            : null
                        }
                      />
                    ))}
                </div>
              </section>
            </div>
          ))}
        </div>
        <DragOverlay>
          {activeCardId && cardsById[activeCardId] ? (
            <article className="grid gap-[0.4rem] rounded-[14px] border border-line bg-card p-[0.45rem] opacity-95 shadow-[0_14px_34px_color-mix(in_oklab,black_18%,transparent_82%)]">
              <div className="grid min-w-0 gap-[0.4rem]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                    {cardsById[activeCardId].caseNumber}
                  </span>
                  <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                    {cardsById[activeCardId].columnKey}
                  </span>
                </div>
                <strong className="truncate">
                  {cardsById[activeCardId].patientName}
                </strong>
                <p className="mt-[0.45rem] line-clamp-2 text-ink-soft">
                  {cardsById[activeCardId].pendingAction}
                </p>
                <div className="mt-[0.62rem] flex items-center justify-between gap-3 text-[0.82rem] text-muted">
                  <span>{cardsById[activeCardId].owner}</span>
                  <span>{cardsById[activeCardId].daysInStage}d in stage</span>
                </div>
              </div>
            </article>
          ) : null}
        </DragOverlay>
      </DndContext>

      <AlertDialog
        open={Boolean(pendingTransition)}
        onOpenChange={(open) => !open && setPendingTransition(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Move {pendingTransition?.card.caseNumber} to{" "}
              {pendingTransition?.to}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Fill required transition details before committing this status
              change.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {pendingTransition && (
            <form action={submitGatedTransition} className="space-y-3">
              {(pendingKind as { formKind?: string } | null)?.formKind ===
                "discharge" && (
                <>
                  <Input name="discharge_date" type="date" required />
                  <Input
                    name="discharge_remarks"
                    placeholder="Discharge remarks (optional)"
                  />
                </>
              )}

              {(pendingKind as { formKind?: string } | null)?.formKind ===
                "pbef_start" && (
                <>
                  <Input name="action_date" type="date" />
                  <Input name="remarks" placeholder="Remarks (optional)" />
                </>
              )}

              {(pendingKind as { formKind?: string } | null)?.formKind ===
                "final_review_ready" && (
                <>
                  <Input name="action_date" type="date" />
                  <Input
                    name="batch_reference"
                    placeholder="Batch reference (optional)"
                  />
                  <Input name="remarks" placeholder="Remarks (optional)" />
                </>
              )}

              {(pendingKind as { formKind?: string } | null)?.formKind ===
                "transmit" && (
                <>
                  <Input name="date_transmitted" type="date" required />
                  <select
                    name="mode_of_transmittal"
                    className="input-soft"
                    required
                  >
                    <option value="">Mode of transmittal</option>
                    <option value="eClaims">eClaims</option>
                    <option value="Physical">Physical</option>
                    <option value="Both">Both</option>
                  </select>
                  <Input
                    name="philhealth_branch"
                    placeholder="PhilHealth branch"
                    required
                  />
                  <Input
                    name="reference_number"
                    placeholder="Reference number"
                    required
                  />
                  <Input
                    name="proof_of_transmittal"
                    placeholder="Proof of transmittal (text reference)"
                    required
                  />
                  <Input
                    name="transmitted_by"
                    placeholder="Transmitted by"
                    required
                  />
                  <Input
                    name="acknowledgement_details"
                    placeholder="Acknowledgement details (optional)"
                  />
                  <Input name="remarks" placeholder="Remarks (optional)" />
                </>
              )}

              {(pendingKind as { formKind?: string } | null)?.formKind ===
                "monitoring_update" && (
                <>
                  <Input name="action_date" type="date" required />
                  <Input name="remarks" placeholder="Remarks" />
                  {pendingTransition.to === "PAID / COLLECTED" && (
                    <Input
                      name="payment_reference"
                      placeholder="Payment reference"
                      required
                    />
                  )}
                </>
              )}

              {(pendingKind as { formKind?: string } | null)?.formKind ===
                "close" && (
                <>
                  <Input name="action_date" type="date" />
                  <Input name="remarks" placeholder="Remarks (optional)" />
                </>
              )}

              {(pendingKind as { formKind?: string } | null)?.formKind ===
                "reroute" && (
                <>
                  <Input name="action_date" type="date" required />
                  <Input
                    name="reroute_reason"
                    placeholder="Reroute reason"
                    required
                  />
                </>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <AlertDialogCancel asChild>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                </AlertDialogCancel>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Confirm"}
                </Button>
              </div>
            </form>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createCaseAction } from "@/app/actions/cases";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AuthUser, Organization } from "@/lib/api";
import { debounce } from "@/lib/debounce";
import type { KanbanCard } from "../types";

const KanbanBoard = dynamic(
  () => import("./KanbanBoard").then((mod) => mod.KanbanBoard),
  { ssr: false },
);

export function KanbanBoardClient({
  user,
  initialCards,
  initialSearch,
  organizations,
  initialOrganizationId,
  loadMore,
}: {
  user: AuthUser;
  initialCards: KanbanCard[];
  initialSearch: string;
  organizations: Organization[];
  initialOrganizationId?: string;
  loadMore?: {
    pageSize: number;
    preparation: { total: number; shown: number; limit: number };
    transmittal: { total: number; shown: number; limit: number };
    monitoring: { total: number; shown: number; limit: number };
  };
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(initialSearch);
  const [organizationId, setOrganizationId] = useState(initialOrganizationId);
  const router = useRouter();
  const pathname = usePathname();
  const role = user.role;
  const isSuperadminReadonly = user.is_superadmin;
  const canCreateCase =
    role !== null &&
    ["REGISTRATION", "BILLING", "MANAGEMENT"].includes(role) &&
    !user.is_superadmin;
  const queueKeys = ["preparation", "transmittal", "monitoring"] as const;
  const loadMoreState = loadMore ?? {
    pageSize: 50,
    preparation: { total: 0, shown: 0, limit: 50 },
    transmittal: { total: 0, shown: 0, limit: 50 },
    monitoring: { total: 0, shown: 0, limit: 50 },
  };

  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        const params = new URLSearchParams();
        const trimmedSearch = value.trim();
        if (trimmedSearch) {
          params.set("search", trimmedSearch);
        }
        if (user.is_superadmin && organizationId) {
          params.set("organizationId", organizationId);
        }
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname);
      }, 300),
    [organizationId, pathname, router, user.is_superadmin],
  );

  useEffect(() => {
    return () => debouncedSearch.cancel();
  }, [debouncedSearch]);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setOrganizationId(initialOrganizationId);
  }, [initialOrganizationId]);

  function buildLoadMoreHref(queue: (typeof queueKeys)[number]) {
    const params = new URLSearchParams();
    if (initialSearch) {
      params.set("search", initialSearch);
    }
    if (user.is_superadmin && initialOrganizationId) {
      params.set("organizationId", initialOrganizationId);
    }

    for (const key of queueKeys) {
      const value =
        key === queue
          ? loadMoreState[key].limit + loadMoreState.pageSize
          : loadMoreState[key].limit;
      params.set(`${key}Limit`, String(value));
    }

    const query = params.toString();
    return query ? `/workflow?${query}` : "/workflow";
  }

  return (
    <>
      <div className="mb-[0.72rem] flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
            Workflow Board
          </p>
          <h1 className="mt-[0.2rem] mb-0 text-[1.35rem]">Workflow</h1>
          <p className="text-[0.84rem] text-muted">
            {isSuperadminReadonly
              ? "Read-only workflow view. Select an organization to inspect its cases."
              : "Drag a case card into a new status lane. Required transitions open a confirmation form before commit."}
          </p>
        </div>
        <div className="flex flex-wrap items-end justify-end gap-2">
          {user.is_superadmin ? (
            <div className="grid gap-1">
              <Label
                htmlFor="workflow-organization-filter"
                className="font-mono text-[0.72rem] tracking-[0.04em] text-muted uppercase"
              >
                Organization
              </Label>
              <Select
                value={organizationId}
                onValueChange={(nextValue) => {
                  setOrganizationId(nextValue);
                  const params = new URLSearchParams();
                  const trimmedSearch = search.trim();
                  if (trimmedSearch) {
                    params.set("search", trimmedSearch);
                  }
                  if (nextValue) {
                    params.set("organizationId", nextValue);
                  }
                  const query = params.toString();
                  router.replace(query ? `${pathname}?${query}` : pathname);
                }}
                disabled={organizations.length === 0}
              >
                <SelectTrigger
                  id="workflow-organization-filter"
                  className="h-[2.35rem] min-w-[240px] rounded-[10px] border border-line bg-panel-strong"
                >
                  <SelectValue placeholder="Select organization" />
                </SelectTrigger>
                <SelectContent>
                  {organizations.map((organization) => (
                    <SelectItem key={organization.id} value={organization.id}>
                      {organization.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}
          <div className="flex items-center gap-2">
            <Input
              value={search}
              onChange={(event) => {
                const nextValue = event.target.value;
                setSearch(nextValue);
                debouncedSearch(nextValue);
              }}
              placeholder="Search patient, case no., patient ID"
              className="h-[2.35rem] min-w-[260px] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] text-[0.9rem] text-[var(--foreground)]"
              aria-label="Search cases"
            />
          </div>
          {canCreateCase ? (
            <Button
              type="button"
              className="btn-primary"
              onClick={() => setOpen(true)}
            >
              Create Case
            </Button>
          ) : null}
        </div>
      </div>
      <KanbanBoard
        user={user}
        initialCards={initialCards}
        organizationId={organizationId}
      />
      <div className="mt-[0.8rem] flex flex-wrap items-center gap-2">
        {queueKeys.map((queue) => {
          const hasMore =
            loadMoreState[queue].shown < loadMoreState[queue].total;
          if (!hasMore) return null;
          return (
            <Button
              key={queue}
              asChild
              variant="outline"
              className="btn-secondary px-2 py-1 text-[0.78rem]"
            >
              <Link href={buildLoadMoreHref(queue)}>Load more {queue}</Link>
            </Button>
          );
        })}
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-80 block bg-[rgba(22,18,13,0.58)] p-0 [backdrop-filter:blur(5px)]"
          role="dialog"
          aria-modal="true"
        >
          <section className="fixed inset-1 h-auto w-auto overflow-auto rounded-[18px] border border-line bg-[color-mix(in_oklab,var(--surface-strong)_94%,white_6%)] p-5 shadow-[var(--shadow)]">
            <div className="sticky top-0 z-1 mb-[0.9rem] flex items-start justify-between gap-3 bg-[color-mix(in_oklab,var(--surface-strong)_94%,white_6%)] pb-2">
              <div>
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Case Registration
                </p>
                <h1 className="mt-[0.35rem] mb-[0.4rem]">
                  Create new PhilHealth case
                </h1>
                <p className="text-ink-soft">
                  Required fields follow the backend case registration contract.
                </p>
              </div>
              <Button
                type="button"
                className="btn-secondary"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Close
              </Button>
            </div>

            <form
              action={createCaseAction}
              className="grid grid-cols-2 gap-[0.7rem] max-[720px]:grid-cols-1"
            >
              <Label className="grid gap-[0.35rem] font-mono text-[0.8rem] text-muted uppercase">
                Patient ID
                <Input
                  name="patient_id"
                  required
                  className="h-[2.45rem] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] font-sans text-[var(--foreground)] normal-case"
                />
              </Label>

              <Label className="grid gap-[0.35rem] font-mono text-[0.8rem] text-muted uppercase">
                Case Number
                <Input
                  name="case_number"
                  required
                  className="h-[2.45rem] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] font-sans text-[var(--foreground)] normal-case"
                />
              </Label>

              <Label className="col-span-2 grid gap-[0.35rem] font-mono text-[0.8rem] text-muted uppercase max-[720px]:col-span-1">
                Patient Name
                <Input
                  name="patient_name"
                  required
                  className="h-[2.45rem] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] font-sans text-[var(--foreground)] normal-case"
                />
              </Label>

              <Label className="grid gap-[0.35rem] font-mono text-[0.8rem] text-muted uppercase">
                PhilHealth PIN
                <Input
                  name="philhealth_pin"
                  required
                  className="h-[2.45rem] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] font-sans text-[var(--foreground)] normal-case"
                />
              </Label>

              <Label className="grid gap-[0.35rem] font-mono text-[0.8rem] text-muted uppercase">
                Membership Category
                <Input
                  name="membership_category"
                  required
                  className="h-[2.45rem] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] font-sans text-[var(--foreground)] normal-case"
                />
              </Label>

              <Label className="grid gap-[0.35rem] font-mono text-[0.8rem] text-muted uppercase">
                Initial Eligibility Check
                <Input
                  name="initial_eligibility_check"
                  required
                  className="h-[2.45rem] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] font-sans text-[var(--foreground)] normal-case"
                />
              </Label>

              <Label className="col-span-2 grid gap-[0.35rem] font-mono text-[0.8rem] text-muted uppercase max-[720px]:col-span-1">
                Attending Physician
                <Input
                  name="attending_physician"
                  required
                  className="h-[2.45rem] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] font-sans text-[var(--foreground)] normal-case"
                />
              </Label>

              <Label className="grid gap-[0.35rem] font-mono text-[0.8rem] text-muted uppercase">
                Ward / Unit
                <Input
                  name="ward_unit"
                  required
                  className="h-[2.45rem] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] font-sans text-[var(--foreground)] normal-case"
                />
              </Label>

              <Label className="grid gap-[0.35rem] font-mono text-[0.8rem] text-muted uppercase">
                Admission Date
                <Input
                  type="date"
                  name="admission_date"
                  required
                  className="h-[2.45rem] rounded-[10px] border border-line bg-panel-strong px-[0.7rem] font-sans text-[var(--foreground)] normal-case"
                />
              </Label>

              <div className="col-span-2 mt-1 max-[720px]:col-span-1">
                <Button
                  type="submit"
                  className="h-[2.55rem] cursor-pointer rounded-[10px] border border-[rgba(88,115,79,0.36)] bg-[linear-gradient(135deg,#4f6b46,#6b885f)] px-4 font-semibold text-white"
                >
                  Create Case
                </Button>
              </div>
            </form>
          </section>
        </div>
      ) : null}
    </>
  );
}

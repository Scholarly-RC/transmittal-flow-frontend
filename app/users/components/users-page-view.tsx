"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AuthUser, Organization } from "@/lib/api";
import { CreateUserModal } from "./create-user-modal";
import { UsersTable } from "./users-table";

type UsersPageViewProps = {
  currentUser: AuthUser;
  users: AuthUser[];
  total: number;
  currentUserId: string;
  organizations: Organization[];
  selectedOrganizationId?: string;
};

export function UsersPageView({
  currentUser,
  users,
  total,
  currentUserId,
  organizations,
  selectedOrganizationId,
}: UsersPageViewProps) {
  const router = useRouter();
  const isSuperadmin = currentUser.is_superadmin;
  const redirectPath =
    isSuperadmin && selectedOrganizationId
      ? `/users?organizationId=${encodeURIComponent(selectedOrganizationId)}`
      : "/users";

  return (
    <main className="min-w-0 w-full max-w-[1750px] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:pt-[0.85rem]">
      <section className="hero-panel mb-[0.25rem] grid gap-6">
        <div className="hero-accent-orb" />
        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-stretch gap-4 max-[1080px]:grid-cols-1">
          <div className="animate-[revealUp_520ms_ease_both]">
            <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
              Management
            </p>
            <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
              User accounts.
            </h1>
            <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
              {isSuperadmin
                ? "Create and manage staff accounts for the selected organization."
                : "Create and manage staff accounts for your organization."}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-4">
        <div className="mb-[0.72rem] flex flex-wrap items-end justify-between gap-3">
          {isSuperadmin ? (
            <div className="grid gap-1">
              <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                Organization
              </p>
              <Select
                value={selectedOrganizationId}
                onValueChange={(nextValue) => {
                  const params = new URLSearchParams();
                  if (nextValue) {
                    params.set("organizationId", nextValue);
                  }
                  const query = params.toString();
                  router.replace(query ? `/users?${query}` : "/users");
                }}
                disabled={organizations.length === 0}
              >
                <SelectTrigger className="h-[2.35rem] min-w-[260px] rounded-[10px] border border-line bg-panel-strong">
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
          ) : (
            <div />
          )}
          <CreateUserModal
            organizationId={selectedOrganizationId}
            redirectPath={redirectPath}
          />
        </div>
      </section>

      <section className="mt-4">
        <div className="mb-[0.72rem] flex items-end justify-between">
          <div>
            <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
              Staff
            </p>
            <h2 className="mt-[0.2rem] mb-0 text-[1.35rem]">All users</h2>
          </div>
          <p className="text-[0.84rem] text-muted">{total} total</p>
        </div>

        <div className="min-w-0">
          <UsersTable
            users={users}
            currentUserId={currentUserId}
            redirectPath={redirectPath}
          />
        </div>
      </section>
    </main>
  );
}

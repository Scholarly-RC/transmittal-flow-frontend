import type { AuthUser } from "@/lib/api";
import { CreateUserModal } from "./create-user-modal";
import { UsersTable } from "./users-table";

type UsersPageViewProps = {
  users: AuthUser[];
  total: number;
  currentUserId: string;
};

export function UsersPageView({
  users,
  total,
  currentUserId,
}: UsersPageViewProps) {
  return (
    <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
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
              Create and manage staff accounts. Only MANAGEMENT users can access
              this page.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-4">
        <div className="mb-[0.72rem] flex items-end justify-end">
          <CreateUserModal />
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

        <UsersTable users={users} currentUserId={currentUserId} />
      </section>
    </main>
  );
}

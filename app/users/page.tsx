import { AlertCircle } from "lucide-react";
import { redirect } from "next/navigation";
import { AppShell } from "@/app/components/app-shell";
import {
  ApiError,
  type AuthUser,
  getCurrentUser,
  getOrganizations,
  getOrganizationUsers,
  getUsers,
  type Organization,
} from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import { UsersPageView } from "./components/users-page-view";

export default async function UsersPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const params = (await searchParams) ?? {};
    const currentUser = await getCurrentUser(token);
    const requestedOrganizationId =
      typeof params.organizationId === "string"
        ? params.organizationId
        : Array.isArray(params.organizationId)
          ? (params.organizationId[0] ?? "")
          : "";

    if (currentUser.role !== "MANAGEMENT" && !currentUser.is_superadmin) {
      redirect("/");
    }

    let organizations: Organization[] = [];
    let selectedOrganizationId: string | undefined;
    let users: AuthUser[] = [];
    let total = 0;

    if (currentUser.is_superadmin) {
      const response = await getOrganizations(token);
      organizations = response.items.filter((item) => item.is_active);
      if (requestedOrganizationId) {
        selectedOrganizationId = organizations.some(
          (item) => item.id === requestedOrganizationId,
        )
          ? requestedOrganizationId
          : undefined;
      }
      if (!selectedOrganizationId) {
        selectedOrganizationId = organizations[0]?.id;
      }

      const orgUsers = selectedOrganizationId
        ? await getOrganizationUsers(token, selectedOrganizationId)
        : { items: [], total: 0 };
      users = orgUsers.items;
      total = orgUsers.total;
    } else {
      const response = await getUsers(token);
      users = response.items;
      total = response.total;
    }

    return (
      <AppShell
        user={currentUser}
        activePage="users"
        toasts={[
          {
            queryKey: "error",
            title: "Error",
            fallbackMessage: "An error occurred.",
            kind: "error",
          },
          {
            queryKey: "notice",
            title: "Success",
            fallbackMessage: "Action completed.",
            kind: "success",
          },
        ]}
      >
        <UsersPageView
          users={users}
          total={total}
          currentUserId={currentUser.id}
          currentUser={currentUser}
          organizations={organizations}
          selectedOrganizationId={selectedOrganizationId}
        />
      </AppShell>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    return (
      <main className="w-full px-4 pt-[1.4rem] pb-[2.5rem] max-[1080px]:px-2 max-[720px]:pt-[0.85rem]">
        <section className="hero-panel grid grid-cols-1 gap-6">
          <div className="hero-accent-orb" />
          <div className="flex items-start gap-4">
            <AlertCircle size={18} />
            <div>
              <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                Error
              </p>
              <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
                Could not load user data.
              </h1>
              <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
                Verify API connection and login state, then retry.
              </p>
              <p className="text-ink-soft">{message}</p>
            </div>
          </div>
        </section>
      </main>
    );
  }
}

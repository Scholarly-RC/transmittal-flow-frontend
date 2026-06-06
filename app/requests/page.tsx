import { redirect } from "next/navigation";
import { AppShell } from "@/app/components/app-shell";
import { ApiError, getCurrentUser, listRollbackRequests } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import { RequestsPageView } from "./requests-page-view";

export default async function RequestsPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  try {
    const currentUser = await getCurrentUser(token);
    if (currentUser.role !== "MANAGEMENT") {
      redirect("/");
    }
    const { items, total } = await listRollbackRequests(token);

    return (
      <AppShell
        user={currentUser}
        activePage="requests"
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
        <RequestsPageView requests={items} total={total} />
      </AppShell>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }
}

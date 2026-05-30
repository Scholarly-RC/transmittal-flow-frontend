import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SidebarNav } from "@/app/components/SidebarNav";
import { QueryParamToast } from "@/components/query-param-toast";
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
      <div className="grid w-full grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-4 pt-[1.2rem] pb-[2.5rem] max-[1080px]:grid-cols-1 max-[1080px]:px-2 max-[1080px]:pt-[0.85rem] max-[720px]:pt-[0.85rem]">
        <Suspense>
          <QueryParamToast
            queryKey="error"
            title="Error"
            fallbackMessage="An error occurred."
            kind="error"
          />
          <QueryParamToast
            queryKey="notice"
            title="Success"
            fallbackMessage="Action completed."
            kind="success"
          />
        </Suspense>
        <SidebarNav user={currentUser} activePage="requests" />
        <RequestsPageView requests={items} total={total} />
      </div>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }
}

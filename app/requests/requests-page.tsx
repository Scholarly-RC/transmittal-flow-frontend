import { redirect } from "next/navigation";
import { QueryParamToasts } from "@/components/query-param-toasts";
import { ApiError, listRollbackRequests } from "@/lib/api";
import { getAuthenticatedSession } from "@/lib/auth";
import { RequestsPageView } from "./requests-page-view";

export default async function RequestsPage() {
  try {
    const { token, currentUser } = await getAuthenticatedSession();
    if (currentUser.role !== "MANAGEMENT") {
      redirect("/");
    }
    const { items, total } = await listRollbackRequests(token);

    return (
      <>
        <QueryParamToasts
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
        />
        <RequestsPageView requests={items} total={total} />
      </>
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }
}

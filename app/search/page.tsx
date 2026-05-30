import { redirect } from "next/navigation";
import { SidebarNav } from "@/app/components/SidebarNav";
import { ApiError, getCurrentUser, searchCases } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";
import { SearchPageView } from "./components/search-page-view";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  try {
    const currentUser = await getCurrentUser(token);
    const results = query ? await searchCases(token, query) : null;

    return (
      <div className="mx-auto grid w-[min(1840px,calc(100vw-2rem))] grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-0 pt-[1.2rem] pb-[2.5rem] max-[1080px]:w-[min(100vw-1rem,100%)] max-[1080px]:grid-cols-1 max-[1080px]:pt-[0.85rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
        <SidebarNav user={currentUser} activePage="search" />
        <SearchPageView query={query} results={results} />
      </div>
    );
  } catch (error) {
    if (isNextRedirectError(error)) {
      throw error;
    }
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }
}

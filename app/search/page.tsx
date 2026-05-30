import Link from "next/link";
import { redirect } from "next/navigation";
import { SidebarNav } from "@/app/components/SidebarNav";
import { ApiError, getCurrentUser, searchCases } from "@/lib/api";
import { isNextRedirectError } from "@/lib/is-next-redirect-error";
import { getAccessToken } from "@/lib/session";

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

        <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
          <section className="relative mb-[0.25rem] grid gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-[1.35rem] shadow-[var(--shadow)]">
            <div className="absolute right-[-6rem] bottom-[-6rem] h-56 w-56 rounded-full bg-[linear-gradient(135deg,rgba(201,109,69,0.18),rgba(217,164,65,0.12))]" />
            <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-stretch gap-4 max-[1080px]:grid-cols-1">
              <div className="animate-[revealUp_520ms_ease_both]">
                <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  Case Search
                </p>
                <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
                  Find a case.
                </h1>
                <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
                  Search by case number, patient name, or PhilHealth PIN.
                </p>
              </div>
            </div>
          </section>

          <section className="mt-4 animate-[revealUp_520ms_ease_both]">
            <form
              method="GET"
              action="/search"
              className="flex max-w-[560px] gap-2"
            >
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Case number, patient name, or PIN…"
                className="h-[2.35rem] flex-1 rounded-[10px] border border-line bg-panel-soft px-3 text-[0.9rem] text-[var(--foreground)]"
              />
              <button
                type="submit"
                className="h-[2.35rem] cursor-pointer rounded-[10px] border border-line bg-panel-soft px-[1.1rem] text-[0.875rem] font-medium text-[var(--foreground)] hover:border-success-border hover:bg-success-soft"
              >
                Search
              </button>
            </form>

            {results === null && (
              <p className="mt-6 text-ink-soft">
                Enter a search term above to find cases.
              </p>
            )}

            {results !== null && results.items.length === 0 && (
              <p className="mt-6 text-ink-soft">
                No cases found for &ldquo;{query}&rdquo;.
              </p>
            )}

            {results !== null && results.items.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
                  {results.total} result{results.total !== 1 ? "s" : ""}
                  {results.total > results.items.length
                    ? ` — showing first ${results.items.length}`
                    : ""}
                </p>
                <div className="grid gap-[0.6rem]">
                  {results.items.map((c) => (
                    <Link
                      key={c.id}
                      href={`/cases/${c.id}`}
                      className="panel-card transition-[transform,box-shadow] duration-180 ease-in hover:-translate-y-[2px] hover:shadow-[0_14px_30px_rgba(43,25,9,0.08)]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                          {c.case_number}
                        </span>
                        <span className="font-mono text-[0.75rem] tracking-[0.04em] uppercase">
                          {c.sub_status || c.main_status}
                        </span>
                      </div>
                      <strong>{c.patient_name}</strong>
                      <p className="mt-[0.45rem] text-ink-soft">
                        {c.ward_unit} · {c.attending_physician}
                      </p>
                      <div className="mt-[0.62rem] flex items-center justify-between gap-3 text-[0.82rem] text-muted">
                        <span>{c.current_owner_role}</span>
                        <span>{c.main_status}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        </main>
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

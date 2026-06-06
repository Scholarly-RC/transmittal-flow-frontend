import { type ReactNode, Suspense } from "react";
import { QueryParamToast } from "@/components/query-param-toast";
import type { AuthUser } from "@/lib/api";
import { cn } from "@/lib/utils";
import { type ActivePage, SidebarNav } from "./SidebarNav";

type ShellToast = {
  fallbackMessage: string;
  kind: "error" | "success";
  queryKey: string;
  title: string;
};

type AppShellProps = {
  activePage: ActivePage;
  children: ReactNode;
  contentClassName?: string;
  toasts?: ShellToast[];
  user: AuthUser;
};

export function AppShell({
  activePage,
  children,
  contentClassName,
  toasts,
  user,
}: AppShellProps) {
  return (
    <>
      {toasts?.length ? (
        <Suspense>
          {toasts.map((toast) => (
            <QueryParamToast
              key={`${toast.queryKey}-${toast.kind}`}
              queryKey={toast.queryKey}
              title={toast.title}
              fallbackMessage={toast.fallbackMessage}
              kind={toast.kind}
            />
          ))}
        </Suspense>
      ) : null}

      <div className="grid w-full grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-4 pt-[1.2rem] pb-[2.5rem] max-[1080px]:grid-cols-1 max-[1080px]:px-2 max-[1080px]:pt-[0.85rem] max-[720px]:pt-[0.85rem]">
        <SidebarNav user={user} activePage={activePage} />

        <div className={cn("min-w-0", contentClassName)}>{children}</div>
      </div>
    </>
  );
}

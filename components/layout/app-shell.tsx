import type { ReactNode } from "react";
import type { AuthUser } from "@/lib/api";
import { cn } from "@/lib/utils";
import { SidebarNav } from "./sidebar-nav";

type AppShellProps = {
  children: ReactNode;
  contentClassName?: string;
  user: AuthUser;
};

export function AppShell({ children, contentClassName, user }: AppShellProps) {
  return (
    <div className="grid w-full grid-cols-[280px_minmax(0,1fr)] items-start gap-4 px-4 pt-[1.2rem] pb-[2.5rem] max-[1080px]:grid-cols-1 max-[1080px]:px-2 max-[1080px]:pt-[0.85rem] max-[720px]:pt-[0.85rem]">
      <SidebarNav user={user} />
      <div className={cn("min-w-0", contentClassName)}>{children}</div>
    </div>
  );
}

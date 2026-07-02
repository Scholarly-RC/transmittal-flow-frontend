import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getAuthenticatedSession } from "@/lib/auth";

export default async function AuthenticatedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { currentUser } = await getAuthenticatedSession();

  return <AppShell user={currentUser}>{children}</AppShell>;
}

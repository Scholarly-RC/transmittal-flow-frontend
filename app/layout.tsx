import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { getCurrentUser } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import { QueueNotifier } from "./components/QueueNotifier";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Transmittal Flow",
  description: "PhilHealth claims monitoring dashboard",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let userRole: string | null = null;
  try {
    const token = await getAccessToken();
    if (token) {
      const user = await getCurrentUser(token);
      userRole = user.role;
    }
  } catch {
    // not logged in — no notifier
  }

  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        spaceGrotesk.variable,
        plexMono.variable,
      )}
    >
      <body className="min-h-full bg-background text-foreground">
        {children}
        {userRole && <QueueNotifier role={userRole} />}
        <Toaster richColors closeButton />
      </body>
    </html>
  );
}

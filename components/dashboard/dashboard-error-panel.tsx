import { AlertCircle } from "lucide-react";

type DashboardErrorPanelProps = {
  message: string;
};

export function DashboardErrorPanel({ message }: DashboardErrorPanelProps) {
  return (
    <main className="mx-auto w-[min(1750px,calc(100vw-2rem))] max-w-[min(1750px,calc(100vw-2rem))] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:w-[min(100vw-1rem,100%)] max-[720px]:pt-[0.85rem]">
      <section className="relative grid grid-cols-1 gap-6 overflow-hidden rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.85))] p-[1.35rem] shadow-[var(--shadow)]">
        <div className="hero-accent-orb" />
        <div className="flex items-start gap-4">
          <AlertCircle size={18} />
          <div>
            <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
              Backend unavailable
            </p>
            <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
              Dashboard could not load backend data.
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

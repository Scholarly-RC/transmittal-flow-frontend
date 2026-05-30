import Link from "next/link";
import type { RoleHero, RoleQueueCta } from "@/types/dashboard";

type DashboardHeroProps = {
  hero: RoleHero;
  queueCta?: RoleQueueCta;
};

export function DashboardHero({ hero, queueCta }: DashboardHeroProps) {
  return (
    <section className="hero-panel mb-[0.25rem] grid gap-6">
      <div className="hero-accent-orb" />
      <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-stretch gap-4 max-[1080px]:grid-cols-1">
        <div className="animate-[revealUp_520ms_ease_both]">
          <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
            Dashboard
          </p>
          <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
            {hero.title}
          </h1>
          <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
            {hero.subtitle}
          </p>
          {queueCta && (
            <Link
              href={queueCta.href}
              className="mt-3 inline-flex items-center rounded-[10px] border border-line bg-panel-soft px-4 py-2 text-[0.875rem] font-medium text-[var(--foreground)] transition-colors hover:border-success-border hover:bg-success-soft"
            >
              {queueCta.label} →
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

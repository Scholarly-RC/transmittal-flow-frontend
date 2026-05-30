import type { MetricCard } from "@/types/dashboard";

type DashboardMetricsProps = {
  cards: MetricCard[];
};

export function DashboardMetrics({ cards }: DashboardMetricsProps) {
  return (
    <section className="mt-4">
      <div className="mb-[0.72rem] flex items-end justify-between">
        <div>
          <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
            Overview
          </p>
          <h2 className="mt-[0.2rem] mb-0 text-[1.35rem]">
            Your current numbers
          </h2>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-[0.65rem] max-[720px]:grid-cols-1">
        {cards.map((card) => (
          <article
            key={card.label}
            className="flex min-h-[102px] flex-col justify-between gap-0 rounded-[24px] border border-line bg-surface p-[0.85rem] [backdrop-filter:blur(14px)]"
          >
            <span className="mb-[0.35rem] block text-[0.82rem] text-muted">
              {card.label}
            </span>
            <strong className="text-[clamp(1.7rem,2.6vw,2.15rem)] leading-none">
              {card.value}
            </strong>
          </article>
        ))}
      </div>
    </section>
  );
}

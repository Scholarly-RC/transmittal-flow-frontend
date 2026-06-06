import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  DOC_SECTIONS,
  MAIN_FLOW,
  MONITORING_FLOW,
  PREPARATION_FLOW,
  REQUIREMENT_ROWS,
} from "./content";

export const metadata: Metadata = {
  title: "Workflow Docs | Transmittal Flow",
  description:
    "Public handbook for the Transmittal Flow PhilHealth claims workflow.",
};

const FULL_WORKFLOW = [
  MAIN_FLOW[0],
  MAIN_FLOW[1],
  MAIN_FLOW[2],
  ...PREPARATION_FLOW,
  MAIN_FLOW[4],
  ...MONITORING_FLOW,
  MAIN_FLOW[6],
] as const;

function SectionCard({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-6 rounded-[26px] border border-line bg-panel-strong p-5 shadow-[var(--shadow)]"
    >
      <div className="mb-5 max-w-3xl">
        <p className="font-mono text-[0.73rem] tracking-[0.08em] text-muted uppercase">
          Handbook Section
        </p>
        <h2 className="mt-2 text-[clamp(1.5rem,3vw,2.2rem)] leading-[1.02] tracking-[-0.03em]">
          {title}
        </h2>
        <p className="mt-3 text-[0.98rem] leading-7 text-ink-soft">{intro}</p>
      </div>
      {children}
    </section>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-hidden rounded-[18px] border border-line bg-[rgba(255,255,255,0.62)]">
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-[0.92rem]">
          <thead className="bg-[rgba(88,115,79,0.1)]">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className="border-b border-line px-4 py-3 font-mono text-[0.73rem] tracking-[0.06em] text-muted uppercase"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.join("|")} className="align-top">
                {row.map((cell) => (
                  <td
                    key={cell}
                    className="border-t border-line px-4 py-3 leading-6 text-foreground"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DocsPage() {
  return (
    <main className="px-4 py-4 sm:px-5 sm:py-5">
      <div className="mx-auto grid w-full max-w-7xl gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="h-fit rounded-[26px] border border-line bg-sidebar p-4 shadow-[var(--shadow)] [backdrop-filter:blur(14px)] lg:sticky lg:top-4">
          <p className="font-mono text-[0.75rem] tracking-[0.05em] text-muted uppercase">
            Public Docs
          </p>
          <h1 className="mt-2 text-[1.7rem] leading-[1.02] tracking-[-0.04em]">
            Transmittal Flow Handbook
          </h1>
          <p className="mt-3 text-[0.93rem] leading-6 text-ink-soft">
            A plain-language guide to the current workflow, ownership, and
            status rules used in the app.
          </p>

          <div className="mt-4 grid gap-2">
            <Button
              asChild
              className="h-[2.7rem] rounded-[12px] border border-success-border bg-[linear-gradient(135deg,#4f6b46,#6b885f)] font-semibold text-white"
            >
              <Link href="/login">Sign in</Link>
            </Button>
          </div>

          <nav aria-label="Docs sections" className="mt-5 grid gap-2">
            {DOC_SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-[12px] border border-line bg-panel-soft px-3 py-2 text-[0.88rem] text-ink-soft transition-colors hover:bg-panel-subtle hover:text-foreground"
              >
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        <div className="grid gap-4">
          <section className="hero-panel">
            <div className="hero-accent-orb" aria-hidden="true" />
            <div className="relative max-w-4xl">
              <p className="font-mono text-[0.75rem] tracking-[0.05em] text-muted uppercase">
                Workflow Documentation
              </p>
              <h2 className="mt-2 text-[clamp(2.2rem,5vw,4.4rem)] leading-[0.94] tracking-[-0.05em]">
                How a claim moves from registration to closure
              </h2>
              <p className="mt-4 max-w-3xl text-[1rem] leading-7 text-ink-soft">
                This page is for external orientation, onboarding, and shared
                understanding. It reflects the current workflow and role names
                already used inside the product.
              </p>
            </div>
          </section>

          <SectionCard
            id="workflow-overview"
            title="End-to-End Workflow Overview"
            intro={DOC_SECTIONS[0].intro}
          >
            <div className="grid gap-4">
              <div className="rounded-[18px] border border-line bg-[rgba(255,255,255,0.62)] p-4">
                <p className="font-mono text-[0.72rem] tracking-[0.06em] text-muted uppercase">
                  Full Workflow
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {FULL_WORKFLOW.map((item, index) => (
                    <div
                      key={item}
                      className="rounded-[12px] border border-line bg-[rgba(255,255,255,0.72)] px-3 py-2"
                    >
                      <p className="font-mono text-[0.67rem] tracking-[0.06em] text-muted uppercase">
                        Step {index + 1}
                      </p>
                      <p className="mt-0.5 text-[0.9rem] leading-5 text-foreground">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            id="requirements"
            title="What Is Required Before Moving To The Next Step"
            intro={DOC_SECTIONS[1].intro}
          >
            <Table
              headers={["From", "To", "Role", "Required before move"]}
              rows={REQUIREMENT_ROWS.map((row) => [
                row.from,
                row.to,
                row.owner,
                row.required,
              ])}
            />
          </SectionCard>
        </div>
      </div>
    </main>
  );
}

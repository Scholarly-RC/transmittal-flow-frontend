import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Organization } from "@/lib/api";
import { BootstrapAdminForOrgModal } from "./bootstrap-admin-for-org-modal";
import { CreateOrganizationModal } from "./create-organization-modal";
import { DeactivateOrganizationButton } from "./deactivate-organization-button";
import { DeleteOrganizationButton } from "./delete-organization-button";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

type OrganizationsPageViewProps = {
  organizations: Organization[];
  total: number;
};

export function OrganizationsPageView({
  organizations,
  total,
}: OrganizationsPageViewProps) {
  return (
    <main className="min-w-0 w-full max-w-[1750px] px-0 pt-[1.4rem] pb-[2.5rem] max-[720px]:pt-[0.85rem]">
      <section className="hero-panel mb-[0.25rem] grid gap-6">
        <div className="hero-accent-orb" />
        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] items-stretch gap-4 max-[1080px]:grid-cols-1">
          <div className="animate-[revealUp_520ms_ease_both]">
            <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
              Superadmin
            </p>
            <h1 className="mt-[0.35rem] mb-[0.5rem] text-[clamp(2rem,3.8vw,3.4rem)] leading-[0.98] tracking-[-0.05em]">
              Organizations.
            </h1>
            <p className="max-w-[48ch] leading-[1.45] text-ink-soft">
              Manage organizations and bootstrap org admin accounts.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-4">
        <div className="mb-[0.72rem] flex items-end justify-end">
          <CreateOrganizationModal />
        </div>
      </section>

      <section className="mt-4">
        <div className="mb-[0.72rem] flex items-end justify-between">
          <div>
            <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
              Organizations
            </p>
            <h2 className="mt-[0.2rem] mb-0 text-[1.35rem]">
              All organizations
            </h2>
          </div>
          <p className="text-[0.84rem] text-muted">{total} total</p>
        </div>

        <div className="overflow-auto rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] max-[720px]:rounded-[22px]">
          <Table className="w-full border-collapse">
            <TableHeader className="[&_tr]:border-line">
              <TableRow>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Name
                </TableHead>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Status
                </TableHead>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Created
                </TableHead>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                  Members
                </TableHead>
                <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem]" />
              </TableRow>
            </TableHeader>
            <TableBody className="[&_tr]:border-line">
              {organizations.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="px-[0.64rem] py-[1.1rem] text-center text-muted"
                  >
                    No organizations found.
                  </TableCell>
                </TableRow>
              )}
              {organizations.map((organization) => (
                <TableRow key={organization.id}>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                    <strong>{organization.name}</strong>
                  </TableCell>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                    <span
                      style={{
                        color: organization.is_active ? "#355f42" : "#7b2430",
                        fontWeight: 600,
                        fontSize: "0.84rem",
                      }}
                    >
                      {organization.is_active ? "Active" : "Inactive"}
                    </span>
                  </TableCell>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left text-[0.82rem] text-muted">
                    {formatDate(organization.created_at)}
                  </TableCell>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left text-[0.82rem] text-muted">
                    {organization.member_count}
                  </TableCell>
                  <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        asChild
                        type="button"
                        variant="outline"
                        className="btn-secondary-sm"
                      >
                        <Link
                          href={`/users?organizationId=${encodeURIComponent(organization.id)}`}
                        >
                          View users
                        </Link>
                      </Button>
                      {organization.is_active ? (
                        <>
                          <BootstrapAdminForOrgModal
                            organizationId={organization.id}
                            organizationName={organization.name}
                          />
                          <DeactivateOrganizationButton
                            organizationId={organization.id}
                            organizationName={organization.name}
                          />
                        </>
                      ) : null}
                      {organization.member_count === 0 ? (
                        <DeleteOrganizationButton
                          organizationId={organization.id}
                          organizationName={organization.name}
                        />
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </main>
  );
}

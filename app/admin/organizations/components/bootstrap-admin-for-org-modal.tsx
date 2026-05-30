"use client";

import { bootstrapOrganizationAdminAction } from "@/app/actions/organizations";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function BootstrapAdminForOrgModal({
  organizationId,
  organizationName,
}: {
  organizationId: string;
  organizationName: string;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" className="btn-secondary-sm">
          Create Org Admin
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Create org admin</AlertDialogTitle>
          <AlertDialogDescription>
            Create a MANAGEMENT account for <strong>{organizationName}</strong>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form
          action={bootstrapOrganizationAdminAction}
          className="grid gap-[0.45rem] rounded-[14px] border border-line bg-[rgba(255,255,255,0.75)] p-[0.75rem]"
        >
          <input type="hidden" name="organization_id" value={organizationId} />
          <label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
            Name
            <input
              name="name"
              placeholder="Full name (optional)"
              className="input-soft"
            />
          </label>
          <label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
            Username
            <input
              name="username"
              required
              minLength={3}
              placeholder="e.g. org-admin"
              className="input-soft"
            />
          </label>
          <label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
            Password
            <input
              type="password"
              name="password"
              required
              minLength={8}
              placeholder="Min 8 characters"
              className="input-soft"
            />
          </label>
          <div className="mt-1 flex justify-end gap-2">
            <AlertDialogCancel asChild>
              <button type="button" className="btn-secondary">
                Cancel
              </button>
            </AlertDialogCancel>
            <button type="submit" className="btn-primary">
              Create Admin
            </button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

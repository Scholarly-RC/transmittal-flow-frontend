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
        <button type="button" className="tf-btn tf-btn-secondary tf-btn-sm">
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
        <form action={bootstrapOrganizationAdminAction} className="action-card">
          <input type="hidden" name="organization_id" value={organizationId} />
          <label>
            Name
            <input name="name" placeholder="Full name (optional)" />
          </label>
          <label>
            Username
            <input
              name="username"
              required
              minLength={3}
              placeholder="e.g. org-admin"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              minLength={8}
              placeholder="Min 8 characters"
            />
          </label>
          <div className="tf-btn-row">
            <AlertDialogCancel asChild>
              <button type="button" className="tf-btn tf-btn-secondary">
                Cancel
              </button>
            </AlertDialogCancel>
            <button type="submit" className="tf-btn tf-btn-primary">
              Create Admin
            </button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

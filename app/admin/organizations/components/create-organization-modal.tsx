"use client";

import { createOrganizationAction } from "@/app/actions/organizations";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function CreateOrganizationModal() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" className="tf-btn tf-btn-primary">
          Create Organization
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Create organization</AlertDialogTitle>
          <AlertDialogDescription>
            Add a new organization for tenant-isolated users and records.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form action={createOrganizationAction} className="action-card">
          <label>
            Organization Name
            <input
              name="name"
              required
              minLength={2}
              placeholder="e.g. North District Hospital"
            />
          </label>
          <div className="tf-btn-row">
            <AlertDialogCancel asChild>
              <button type="button" className="tf-btn tf-btn-secondary">
                Cancel
              </button>
            </AlertDialogCancel>
            <button type="submit" className="tf-btn tf-btn-primary">
              Create
            </button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

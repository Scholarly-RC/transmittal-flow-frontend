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
        <button type="button" className="btn-primary">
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
        <form
          action={createOrganizationAction}
          className="grid gap-[0.45rem] rounded-[14px] border border-line bg-[rgba(255,255,255,0.75)] p-[0.75rem]"
        >
          <label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
            Organization Name
            <input
              name="name"
              required
              minLength={2}
              placeholder="e.g. North District Hospital"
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
              Create
            </button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

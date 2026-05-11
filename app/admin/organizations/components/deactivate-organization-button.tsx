"use client";

import { useState } from "react";
import { deactivateOrganizationAction } from "@/app/actions/organizations";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function DeactivateOrganizationButton({
  organizationId,
  organizationName,
}: {
  organizationId: string;
  organizationName: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <button type="button" className="tf-btn tf-btn-secondary tf-btn-sm">
          Deactivate
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Deactivate organization?</AlertDialogTitle>
          <AlertDialogDescription>
            This will block all users in <strong>{organizationName}</strong>{" "}
            from logging in.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form action={deactivateOrganizationAction}>
          <input type="hidden" name="organization_id" value={organizationId} />
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <button type="button" className="tf-btn tf-btn-secondary">
                Cancel
              </button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <button type="submit" className="tf-btn tf-btn-primary">
                Confirm Deactivate
              </button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

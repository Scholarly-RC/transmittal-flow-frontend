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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateOrganizationModal() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" className="btn-primary">
          Create Organization
        </Button>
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
          className="form-card grid gap-[0.45rem]"
        >
          <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
            Organization Name
            <Input
              name="name"
              required
              minLength={2}
              placeholder="e.g. North District Hospital"
              className="input-soft"
            />
          </Label>
          <div className="mt-1 flex justify-end gap-2">
            <AlertDialogCancel asChild>
              <Button type="button" variant="outline" className="btn-secondary">
                Cancel
              </Button>
            </AlertDialogCancel>
            <Button type="submit" className="btn-primary">
              Create
            </Button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

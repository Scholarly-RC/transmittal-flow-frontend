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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
        <Button type="button" variant="outline" className="btn-secondary-sm">
          Create Org Admin
        </Button>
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
          className="form-card grid gap-[0.45rem]"
        >
          <Input type="hidden" name="organization_id" value={organizationId} />
          <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
            Name
            <Input
              name="name"
              placeholder="Full name (optional)"
              className="input-soft"
            />
          </Label>
          <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
            Username
            <Input
              name="username"
              required
              minLength={3}
              placeholder="e.g. org-admin"
              className="input-soft"
            />
          </Label>
          <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
            Password
            <Input
              type="password"
              name="password"
              required
              minLength={8}
              placeholder="Min 8 characters"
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
              Create Admin
            </Button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

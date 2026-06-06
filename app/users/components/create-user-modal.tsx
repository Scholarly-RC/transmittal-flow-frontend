"use client";

import { createUserAction } from "@/app/actions/users";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLES = [
  "REGISTRATION",
  "WARD",
  "BILLING",
  "CLAIMS",
  "CLAIMS_SUPERVISOR",
  "LIAISON",
  "MONITORING",
  "MANAGEMENT",
];

type CreateUserModalProps = {
  organizationId?: string;
  redirectPath?: string;
  title?: string;
  description?: string;
};

export function CreateUserModal({
  organizationId,
  redirectPath = "/users",
  title = "Create user",
  description = "Add a new staff account with an initial role and password.",
}: CreateUserModalProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" className="btn-primary">
          Create User
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        <form
          action={createUserAction}
          className="grid gap-[0.45rem] rounded-[14px] border border-line bg-panel-muted p-[0.75rem]"
        >
          <Input type="hidden" name="redirect_path" value={redirectPath} />
          {organizationId ? (
            <Input
              type="hidden"
              name="organization_id"
              value={organizationId}
            />
          ) : null}
          <div className="grid grid-cols-2 gap-[0.55rem] max-[720px]:grid-cols-1">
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
                placeholder="e.g. jdelacruz"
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
            <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
              Role
              <Select name="role" defaultValue={ROLES[0]}>
                <SelectTrigger className="input-soft h-[2.25rem] w-full">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Label>
          </div>

          <div className="mt-1 flex justify-end gap-2">
            <AlertDialogCancel asChild>
              <Button type="button" variant="outline" className="btn-secondary">
                Cancel
              </Button>
            </AlertDialogCancel>
            <Button type="submit" className="btn-primary">
              Create User
            </Button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

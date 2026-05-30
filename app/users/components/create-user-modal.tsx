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

export function CreateUserModal() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" className="btn-primary">
          Create User
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Create user</AlertDialogTitle>
          <AlertDialogDescription>
            Add a new staff account with an initial role and password.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form
          action={createUserAction}
          className="grid gap-[0.45rem] rounded-[14px] border border-line bg-panel-muted p-[0.75rem]"
        >
          <div className="grid grid-cols-2 gap-[0.55rem] max-[720px]:grid-cols-1">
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
                placeholder="e.g. jdelacruz"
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
            <label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
              Role
              <select name="role" required className="input-soft">
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-1 flex justify-end gap-2">
            <AlertDialogCancel asChild>
              <button type="button" className="btn-secondary">
                Cancel
              </button>
            </AlertDialogCancel>
            <button type="submit" className="btn-primary">
              Create User
            </button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

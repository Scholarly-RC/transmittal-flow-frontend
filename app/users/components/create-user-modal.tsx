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
        <button type="button" className="tf-btn tf-btn-primary">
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

        <form action={createUserAction} className="action-card">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "0.55rem",
            }}
          >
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
                placeholder="e.g. jdelacruz"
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
            <label>
              Role
              <select name="role" required>
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="tf-btn-row">
            <AlertDialogCancel asChild>
              <button type="button" className="tf-btn tf-btn-secondary">
                Cancel
              </button>
            </AlertDialogCancel>
            <button type="submit" className="tf-btn tf-btn-primary">
              Create User
            </button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

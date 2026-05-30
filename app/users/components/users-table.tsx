"use client";

import { useState } from "react";
import { updateUserAction } from "@/app/actions/users";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { AuthUser } from "@/lib/api";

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

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function UsersTable({
  users,
  currentUserId,
}: {
  users: AuthUser[];
  currentUserId: string;
}) {
  const [editTarget, setEditTarget] = useState<AuthUser | null>(null);

  return (
    <>
      <div className="overflow-auto rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] max-[720px]:rounded-[22px]">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Name
              </th>
              <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Username
              </th>
              <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Role
              </th>
              <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Status
              </th>
              <th className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Created
              </th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-[0.64rem] py-[1.1rem] text-center text-muted"
                >
                  No users found.
                </td>
              </tr>
            )}
            {users.map((user) => (
              <tr key={user.id}>
                <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <strong>{user.name || "—"}</strong>
                </td>
                <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <code className="text-[0.82rem]">{user.username}</code>
                </td>
                <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel-soft px-[0.6rem] py-[0.3rem] font-mono text-[0.7rem] tracking-[0.04em] uppercase">
                    {user.role}
                  </span>
                </td>
                <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <span
                    style={{
                      color: user.is_active ? "#355f42" : "#7b2430",
                      fontWeight: 600,
                      fontSize: "0.84rem",
                    }}
                  >
                    {user.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left text-[0.82rem] text-muted">
                  {formatDate(user.created_at)}
                </td>
                <td className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <button
                    type="button"
                    onClick={() => setEditTarget(user)}
                    className="btn-secondary-sm"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AlertDialog
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Edit User</AlertDialogTitle>
          </AlertDialogHeader>

          {editTarget && (
            <form
              key={editTarget.id}
              action={updateUserAction}
              className="mt-1 grid gap-[0.65rem]"
            >
              <input type="hidden" name="user_id" value={editTarget.id} />

              <label className="grid gap-[0.26rem]">
                <span className="font-mono text-[0.74rem] text-muted uppercase">
                  Name
                </span>
                <input
                  name="name"
                  defaultValue={editTarget.name ?? ""}
                  placeholder="Full name"
                  className="input-soft"
                />
              </label>

              <label className="grid gap-[0.26rem]">
                <span className="font-mono text-[0.74rem] text-muted uppercase">
                  Role
                </span>
                <select
                  name="role"
                  defaultValue={editTarget.role}
                  disabled={editTarget.id === currentUserId}
                  className="input-soft"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                {editTarget.id === currentUserId && (
                  <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
                    Cannot change your own role.
                  </p>
                )}
              </label>

              <label className="grid gap-[0.26rem]">
                <span className="font-mono text-[0.74rem] text-muted uppercase">
                  Status
                </span>
                <select
                  name="is_active"
                  defaultValue={String(editTarget.is_active)}
                  disabled={editTarget.id === currentUserId}
                  className="input-soft"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
                {editTarget.id === currentUserId && (
                  <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
                    Cannot deactivate your own account.
                  </p>
                )}
              </label>

              <div className="mt-[0.3rem] flex justify-end gap-2">
                <AlertDialogCancel asChild>
                  <button type="button" className="btn-secondary">
                    Cancel
                  </button>
                </AlertDialogCancel>
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

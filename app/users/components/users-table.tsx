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
      <div className="case-table-wrap">
        <table className="case-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan={6} className="case-table-empty">
                  No users found.
                </td>
              </tr>
            )}
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.name || "—"}</strong>
                </td>
                <td>
                  <code style={{ fontSize: "0.82rem" }}>{user.username}</code>
                </td>
                <td>
                  <span
                    className="hero-chip"
                    style={{ fontSize: "0.7rem", padding: "0.3rem 0.6rem" }}
                  >
                    {user.role}
                  </span>
                </td>
                <td>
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
                <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                  {formatDate(user.created_at)}
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => setEditTarget(user)}
                    className="tf-btn tf-btn-secondary tf-btn-sm"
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
              style={{ display: "grid", gap: "0.65rem", marginTop: "0.25rem" }}
            >
              <input type="hidden" name="user_id" value={editTarget.id} />

              <label
                className="action-card"
                style={{ background: "none", border: "none", padding: 0 }}
              >
                <span
                  style={{
                    color: "var(--muted)",
                    fontSize: "0.74rem",
                    fontFamily: "var(--font-mono)",
                    textTransform: "uppercase",
                  }}
                >
                  Name
                </span>
                <input
                  name="name"
                  defaultValue={editTarget.name ?? ""}
                  placeholder="Full name"
                  style={{
                    height: "2.25rem",
                    border: "1px solid var(--line)",
                    borderRadius: "9px",
                    padding: "0 0.62rem",
                    font: "inherit",
                    background: "#fff",
                  }}
                />
              </label>

              <label style={{ display: "grid", gap: "0.26rem" }}>
                <span
                  style={{
                    color: "var(--muted)",
                    fontSize: "0.74rem",
                    fontFamily: "var(--font-mono)",
                    textTransform: "uppercase",
                  }}
                >
                  Role
                </span>
                <select
                  name="role"
                  defaultValue={editTarget.role}
                  disabled={editTarget.id === currentUserId}
                  style={{
                    height: "2.25rem",
                    border: "1px solid var(--line)",
                    borderRadius: "9px",
                    padding: "0 0.62rem",
                    font: "inherit",
                    background: "#fff",
                  }}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                {editTarget.id === currentUserId && (
                  <p className="action-hint">Cannot change your own role.</p>
                )}
              </label>

              <label style={{ display: "grid", gap: "0.26rem" }}>
                <span
                  style={{
                    color: "var(--muted)",
                    fontSize: "0.74rem",
                    fontFamily: "var(--font-mono)",
                    textTransform: "uppercase",
                  }}
                >
                  Status
                </span>
                <select
                  name="is_active"
                  defaultValue={String(editTarget.is_active)}
                  disabled={editTarget.id === currentUserId}
                  style={{
                    height: "2.25rem",
                    border: "1px solid var(--line)",
                    borderRadius: "9px",
                    padding: "0 0.62rem",
                    font: "inherit",
                    background: "#fff",
                  }}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
                {editTarget.id === currentUserId && (
                  <p className="action-hint">
                    Cannot deactivate your own account.
                  </p>
                )}
              </label>

              <div className="tf-btn-row" style={{ marginTop: "0.3rem" }}>
                <AlertDialogCancel asChild>
                  <button type="button" className="tf-btn tf-btn-secondary">
                    Cancel
                  </button>
                </AlertDialogCancel>
                <button type="submit" className="tf-btn tf-btn-primary">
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

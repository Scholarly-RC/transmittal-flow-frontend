"use client";

import { useState } from "react";
import { updateUserAction } from "@/app/actions/users";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  redirectPath = "/users",
}: {
  users: AuthUser[];
  currentUserId: string;
  redirectPath?: string;
}) {
  const [editTarget, setEditTarget] = useState<AuthUser | null>(null);

  return (
    <>
      <div className="overflow-auto rounded-[24px] border border-line bg-surface p-[0.88rem] [backdrop-filter:blur(14px)] max-[720px]:rounded-[22px]">
        <Table className="w-full border-collapse">
          <TableHeader>
            <TableRow>
              <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Name
              </TableHead>
              <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Username
              </TableHead>
              <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Role
              </TableHead>
              <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Status
              </TableHead>
              <TableHead className="border-b border-line px-[0.64rem] py-[0.7rem] text-left font-mono text-[0.72rem] text-muted uppercase">
                Created
              </TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="px-[0.64rem] py-[1.1rem] text-center text-muted"
                >
                  No users found.
                </TableCell>
              </TableRow>
            )}
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <strong>{user.name || "—"}</strong>
                </TableCell>
                <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <code className="text-[0.82rem]">{user.username}</code>
                </TableCell>
                <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel-soft px-[0.6rem] py-[0.3rem] font-mono text-[0.7rem] tracking-[0.04em] uppercase">
                    {user.role ?? "SUPERADMIN"}
                  </span>
                </TableCell>
                <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <span
                    style={{
                      color: user.is_active ? "#355f42" : "#7b2430",
                      fontWeight: 600,
                      fontSize: "0.84rem",
                    }}
                  >
                    {user.is_active ? "Active" : "Inactive"}
                  </span>
                </TableCell>
                <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left text-[0.82rem] text-muted">
                  {formatDate(user.created_at)}
                </TableCell>
                <TableCell className="border-b border-line px-[0.64rem] py-[0.7rem] text-left">
                  <Button
                    type="button"
                    onClick={() => setEditTarget(user)}
                    variant="outline"
                    className="btn-secondary-sm"
                  >
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Edit User</AlertDialogTitle>
            <AlertDialogDescription>
              Update the selected user&apos;s name, role, or account status.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {editTarget && (
            <form
              key={editTarget.id}
              action={updateUserAction}
              className="mt-1 grid gap-[0.65rem]"
            >
              <Input type="hidden" name="user_id" value={editTarget.id} />
              <Input type="hidden" name="redirect_path" value={redirectPath} />

              <Label className="grid gap-[0.26rem]">
                <span className="font-mono text-[0.74rem] text-muted uppercase">
                  Name
                </span>
                <Input
                  name="name"
                  defaultValue={editTarget.name ?? ""}
                  placeholder="Full name"
                  className="input-soft"
                />
              </Label>

              <Label className="grid gap-[0.26rem]">
                <span className="font-mono text-[0.74rem] text-muted uppercase">
                  Role
                </span>
                {editTarget.role ? (
                  <Select
                    name="role"
                    defaultValue={editTarget.role}
                    disabled={editTarget.id === currentUserId}
                  >
                    <SelectTrigger className="input-soft h-[2.25rem] w-full">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="rounded-[10px] border border-line bg-panel-soft px-[0.7rem] py-[0.6rem] text-[0.8rem] text-ink-soft">
                    Roleless superadmin account.
                  </div>
                )}
                {editTarget.id === currentUserId && (
                  <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
                    Cannot change your own role.
                  </p>
                )}
              </Label>

              <Label className="grid gap-[0.26rem]">
                <span className="font-mono text-[0.74rem] text-muted uppercase">
                  Status
                </span>
                <Select
                  name="is_active"
                  defaultValue={String(editTarget.is_active)}
                  disabled={editTarget.id === currentUserId}
                >
                  <SelectTrigger className="input-soft h-[2.25rem] w-full">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
                {editTarget.id === currentUserId && (
                  <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
                    Cannot deactivate your own account.
                  </p>
                )}
              </Label>

              <div className="mt-[0.3rem] flex justify-end gap-2">
                <AlertDialogCancel asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="btn-secondary"
                  >
                    Cancel
                  </Button>
                </AlertDialogCancel>
                <Button type="submit" className="btn-primary">
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

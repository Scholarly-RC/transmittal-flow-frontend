"use server";

import { redirect } from "next/navigation";
import { ApiError, registerUser, updateUser } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

function withMessage(path: string, key: "error" | "notice", message: string) {
  return `${path}?${key}=${encodeURIComponent(message)}`;
}

function getRedirectPath(formData: FormData, fallback: string) {
  const value = String(formData.get("redirect_path") ?? "").trim();
  return value.startsWith("/") ? value : fallback;
}

async function requireToken() {
  const token = await getAccessToken();
  if (!token) redirect("/login");
  return token;
}

export async function createUserAction(formData: FormData) {
  const token = await requireToken();
  const redirectPath = getRedirectPath(formData, "/users");
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();
  const nameRaw = String(formData.get("name") ?? "").trim();
  const name = nameRaw || undefined;
  const organizationId = String(formData.get("organization_id") ?? "").trim();

  if (!username || !password || !role) {
    redirect(
      withMessage(
        redirectPath,
        "error",
        "Username, password, and role are required.",
      ),
    );
  }

  try {
    await registerUser(token, {
      username,
      password,
      role,
      name,
      organization_id: organizationId || undefined,
    });
    redirect(
      withMessage(redirectPath, "notice", `User "${username}" created.`),
    );
  } catch (error) {
    if (error instanceof ApiError) {
      redirect(withMessage(redirectPath, "error", error.message));
    }
    redirect(withMessage(redirectPath, "error", "Failed to create user."));
  }
}

export async function updateUserAction(formData: FormData) {
  const token = await requireToken();
  const redirectPath = getRedirectPath(formData, "/users");
  const userId = String(formData.get("user_id") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim() || undefined;
  const nameRaw = String(formData.get("name") ?? "").trim();
  const name = nameRaw || null;
  const isActiveRaw = formData.get("is_active");
  const is_active = isActiveRaw !== null ? isActiveRaw === "true" : undefined;

  if (!userId) {
    redirect(withMessage(redirectPath, "error", "Invalid user ID."));
  }

  try {
    await updateUser(token, userId, { role, name, is_active });
    redirect(withMessage(redirectPath, "notice", "User updated."));
  } catch (error) {
    if (error instanceof ApiError) {
      redirect(withMessage(redirectPath, "error", error.message));
    }
    redirect(withMessage(redirectPath, "error", "Failed to update user."));
  }
}

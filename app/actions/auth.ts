"use server";

import { redirect } from "next/navigation";
import { ApiError, loginWithPassword } from "@/lib/api";
import { clearAccessToken, setAccessToken } from "@/lib/session";

function redirectWithError(message: string) {
  redirect(`/login?error=${encodeURIComponent(message)}`);
}

export async function loginAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    redirectWithError("Enter username and password.");
  }

  try {
    const token = await loginWithPassword(username, password);
    await setAccessToken(token.access_token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectWithError("Invalid username or password.");
    }

    redirectWithError(
      error instanceof Error ? error.message : "Unable to login.",
    );
  }

  redirect("/");
}

export async function logoutAction() {
  await clearAccessToken();
  redirect("/login");
}

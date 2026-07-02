import { redirect } from "next/navigation";
import { cache } from "react";
import { ApiError, getCurrentUser } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

export const getAuthenticatedSession = cache(async () => {
  const token = await getAccessToken();
  if (!token) {
    redirect("/login");
  }

  try {
    const currentUser = await getCurrentUser(token);
    return { token, currentUser };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }
});

import { redirect } from "next/navigation";
import { ApiError, getCurrentUser } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import { LoginPageView } from "./components/login-page-view";

export default async function LoginPage() {
  const token = await getAccessToken();

  if (token) {
    try {
      await getCurrentUser(token);
      redirect("/");
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        throw error;
      }
    }
  }

  return <LoginPageView />;
}

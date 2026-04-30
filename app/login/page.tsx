import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import { QueryParamToast } from "@/components/query-param-toast";
import { ApiError, getCurrentUser } from "@/lib/api";
import { clearAccessToken, getAccessToken } from "@/lib/session";

export default async function LoginPage() {
  const token = await getAccessToken();

  if (token) {
    try {
      await getCurrentUser(token);
      redirect("/");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await clearAccessToken();
      }
    }
  }

  return (
    <main className="auth-shell">
      <QueryParamToast
        queryKey="error"
        title="Unable to sign in"
        fallbackMessage="Unable to login."
      />
      <section className="auth-hero">
        <div>
          <p className="eyebrow">PhilHealth Claims Monitoring</p>
          <h1>Operations Command Desk</h1>
          <p>Sign in with your backend account.</p>
        </div>
        <form action={loginAction} className="auth-form">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />

          <button type="submit">Sign In</button>
        </form>
      </section>
    </main>
  );
}

import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions/auth";
import { ApiError, getCurrentUser } from "@/lib/api";
import { clearAccessToken, getAccessToken } from "@/lib/session";

function copyFromError(errorText: string | undefined) {
  if (!errorText) return "Sign in with your backend account.";
  return decodeURIComponent(errorText.replace(/\+/g, " "));
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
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

  const helperText = copyFromError(params.error);

  return (
    <main className="auth-shell">
      <section className="auth-hero">
        <div>
          <p className="eyebrow">PhilHealth Claims Monitoring</p>
          <h1>Operations Command Desk</h1>
          <p>{helperText}</p>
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

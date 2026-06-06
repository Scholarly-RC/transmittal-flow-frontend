import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import { QueryParamToast } from "@/components/query-param-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginPageView() {
  return (
    <main className="grid min-h-svh place-items-center p-4">
      <QueryParamToast
        queryKey="error"
        title="Unable to sign in"
        fallbackMessage="Unable to login."
      />
      <section className="grid w-[min(880px,100%)] grid-cols-[1.2fr_0.8fr] gap-[1.1rem] rounded-[30px] border border-line bg-[linear-gradient(135deg,rgba(255,249,240,0.95),rgba(247,237,221,0.86))] p-[1.4rem] shadow-[var(--shadow)] max-[1080px]:grid-cols-1">
        <div>
          <p className="font-mono text-[0.75rem] tracking-[0.04em] text-muted uppercase">
            PhilHealth Claims Monitoring
          </p>
          <h1 className="mt-[0.4rem] mb-[0.4rem] text-[clamp(2rem,4.5vw,3.6rem)] leading-[0.95] tracking-[-0.04em]">
            Operations Command Desk
          </h1>
          <p className="text-ink-soft">Sign in with your backend account.</p>
          <p className="mt-4 text-[0.92rem] text-muted">
            New to the workflow?{" "}
            <Link
              href="/docs"
              className="font-semibold text-foreground underline"
            >
              Read the public documentation
            </Link>
            .
          </p>
        </div>
        <form
          action={loginAction}
          className="grid gap-[0.55rem] rounded-[22px] border border-line bg-panel-muted p-4"
        >
          <Label
            htmlFor="username"
            className="font-mono text-[0.8rem] text-muted uppercase"
          >
            Username
          </Label>
          <Input
            id="username"
            name="username"
            autoComplete="username"
            required
            className="h-[2.65rem] rounded-[12px] border border-line bg-panel-input px-3"
          />

          <Label
            htmlFor="password"
            className="font-mono text-[0.8rem] text-muted uppercase"
          >
            Password
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-[2.65rem] rounded-[12px] border border-line bg-panel-input px-3"
          />

          <Button
            type="submit"
            variant="default"
            className="mt-2 h-[2.7rem] cursor-pointer rounded-[12px] border border-success-border bg-[linear-gradient(135deg,#4f6b46,#6b885f)] font-semibold text-white"
          >
            Sign In
          </Button>
        </form>
      </section>
    </main>
  );
}

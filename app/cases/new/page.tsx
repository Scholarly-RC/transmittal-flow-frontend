import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { createCaseAction } from "@/app/actions/cases";
import { ApiError, getCurrentUser } from "@/lib/api";
import { getAccessToken } from "@/lib/session";

function copyFromQuery(value: string | undefined, fallback: string) {
  if (!value) return fallback;
  return decodeURIComponent(value.replace(/\+/g, " "));
}

export default async function NewCasePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const token = await getAccessToken();
  if (!token) {
    redirect("/login");
  }

  let currentUser: Awaited<ReturnType<typeof getCurrentUser>>;
  try {
    currentUser = await getCurrentUser(token);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login?error=Session%20expired.%20Sign%20in%20again.");
    }
    throw error;
  }

  const params = await searchParams;
  const errorMessage = copyFromQuery(params.error, "");

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar reveal-up">
        <div className="sidebar-block">
          <p className="eyebrow">Transmittal Flow</p>
          <h2>Navigation</h2>
          <p className="meta-copy">
            Signed in as{" "}
            <strong>{currentUser.name || currentUser.username}</strong>
          </p>
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <Link href="/" className="sidebar-link">
            Dashboard
          </Link>
          <Link href="/cases/new" className="sidebar-link sidebar-link-active">
            Create Case
          </Link>
          <Link href="/queues/preparation" className="sidebar-link">
            Queues
          </Link>
          <div className="sidebar-submenu">
            <Link href="/queues/preparation" className="sidebar-sublink">
              Preparation
            </Link>
            <Link href="/queues/transmittal" className="sidebar-sublink">
              Transmittal
            </Link>
            <Link href="/queues/monitoring" className="sidebar-sublink">
              Monitoring
            </Link>
          </div>
        </nav>
        <div className="sidebar-block sidebar-block-bottom">
          <form action={logoutAction}>
            <button type="submit" className="logout-button">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="dashboard-shell dashboard-content">
        <section className="detail-card create-case-card">
          <div className="create-case-header">
            <div>
              <p className="eyebrow">Case Registration</p>
              <h1>Create new PhilHealth case</h1>
              <p>
                Required fields follow the backend case registration contract.
              </p>
            </div>
          </div>

          {errorMessage ? (
            <p className="status-message error">{errorMessage}</p>
          ) : null}

          <form action={createCaseAction} className="case-form-grid">
            <label>
              Patient ID
              <input name="patient_id" required />
            </label>

            <label>
              Case Number
              <input name="case_number" required />
            </label>

            <label className="span-2">
              Patient Name
              <input name="patient_name" required />
            </label>

            <label>
              PhilHealth PIN
              <input name="philhealth_pin" required />
            </label>

            <label>
              Membership Category
              <input name="membership_category" required />
            </label>

            <label>
              Initial Eligibility Check
              <input name="initial_eligibility_check" required />
            </label>

            <label className="span-2">
              Attending Physician
              <input name="attending_physician" required />
            </label>

            <label>
              Ward / Unit
              <input name="ward_unit" required />
            </label>

            <label>
              Admission Date
              <input type="date" name="admission_date" required />
            </label>

            <div className="span-2 form-actions">
              <button type="submit">Create Case</button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

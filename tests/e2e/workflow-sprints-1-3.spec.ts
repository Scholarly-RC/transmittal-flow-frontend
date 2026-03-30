import {
  type APIRequestContext,
  expect,
  type Page,
  test,
} from "@playwright/test";

const apiBaseUrl = process.env.E2E_API_URL ?? "http://127.0.0.1:8000";

function uniqueId() {
  return `${Date.now()}-${Math.floor(Math.random() * 100_000)}`;
}

type Role =
  | "REGISTRATION"
  | "WARD"
  | "CLAIMS"
  | "CLAIMS_SUPERVISOR"
  | "MONITORING";

async function registerUser(
  request: APIRequestContext,
  username: string,
  role: Role,
) {
  const response = await request.post(`${apiBaseUrl}/auth/register`, {
    data: {
      username,
      password: "secret123",
      role,
      name: username,
    },
  });

  expect(response.ok(), await response.text()).toBeTruthy();
}

async function loginToken(request: APIRequestContext, username: string) {
  const response = await request.post(`${apiBaseUrl}/auth/login`, {
    data: { username, password: "secret123" },
  });
  expect(response.ok(), await response.text()).toBeTruthy();
  const payload = (await response.json()) as { access_token: string };
  return payload.access_token;
}

async function apiPost(
  request: APIRequestContext,
  token: string,
  path: string,
  data: Record<string, unknown>,
) {
  const response = await request.post(`${apiBaseUrl}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    data,
  });
  expect(response.ok(), await response.text()).toBeTruthy();
  return response;
}

async function apiCreateCaseAtPbefDone(
  request: APIRequestContext,
  suffix: string,
  users: {
    registration: string;
    ward: string;
    claims: string;
  },
) {
  const caseNumber = `CASE-E2E-P2-${suffix}`;
  const patientId = `PAT-E2E-P2-${suffix}`;
  const registrationToken = await loginToken(request, users.registration);
  const wardToken = await loginToken(request, users.ward);
  const claimsToken = await loginToken(request, users.claims);

  const createResponse = await request.post(`${apiBaseUrl}/cases`, {
    headers: { Authorization: `Bearer ${registrationToken}` },
    data: {
      patient_id: patientId,
      case_number: caseNumber,
      patient_name: "Playwright Sprint Two",
      philhealth_pin: "999999999999",
      membership_category: "Direct Contributor",
      initial_eligibility_check: "Eligible",
      attending_physician: "Dr. E2E",
      ward_unit: "Ward E2E",
      admission_date: "2026-03-30",
    },
  });
  expect(createResponse.ok(), await createResponse.text()).toBeTruthy();
  const created = (await createResponse.json()) as { id: string };

  await apiPost(request, wardToken, `/cases/${created.id}/admit`, {
    remarks: "admitted",
    action_date: "2026-03-30",
  });
  await apiPost(request, wardToken, `/cases/${created.id}/discharge`, {
    discharge_date: "2026-03-31",
    discharge_remarks: "ok",
  });
  await apiPost(
    request,
    claimsToken,
    `/cases/${created.id}/preparation/pbef/start`,
    {
      action_date: "2026-04-01",
    },
  );
  await apiPost(
    request,
    claimsToken,
    `/cases/${created.id}/preparation/pbef/complete`,
    {
      action_date: "2026-04-01",
    },
  );

  return { caseId: created.id, caseNumber };
}

async function apiCreateCaseAtReadyForTransmittal(
  request: APIRequestContext,
  suffix: string,
  users: {
    registration: string;
    ward: string;
    claims: string;
    supervisor: string;
  },
) {
  const { caseId, caseNumber } = await apiCreateCaseAtPbefDone(
    request,
    suffix,
    {
      registration: users.registration,
      ward: users.ward,
      claims: users.claims,
    },
  );
  const supervisorToken = await loginToken(request, users.supervisor);
  const claimsToken = await loginToken(request, users.claims);

  await apiPost(
    request,
    supervisorToken,
    `/cases/${caseId}/preparation/completeness/queue`,
    {
      action_date: "2026-04-02",
      remarks: "queue",
    },
  );
  await apiPost(
    request,
    supervisorToken,
    `/cases/${caseId}/preparation/completeness/check`,
    {
      outcome: "COMPLETE",
      action_date: "2026-04-02",
    },
  );
  await apiPost(
    request,
    claimsToken,
    `/cases/${caseId}/preparation/scanning/start`,
    {
      action_date: "2026-04-03",
    },
  );
  await apiPost(
    request,
    claimsToken,
    `/cases/${caseId}/preparation/scanning/complete`,
    {
      action_date: "2026-04-03",
    },
  );
  await apiPost(
    request,
    supervisorToken,
    `/cases/${caseId}/preparation/final-review/start`,
    {
      action_date: "2026-04-04",
    },
  );
  await apiPost(
    request,
    supervisorToken,
    `/cases/${caseId}/preparation/final-review/ready`,
    {
      action_date: "2026-04-04",
      batch_reference: `BATCH-${suffix}`,
    },
  );

  return { caseId, caseNumber };
}

async function login(page: Page, username: string, password = "secret123") {
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/$/);
}

async function signOut(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/login$/);
}

async function openCaseFromDashboard(page: Page, caseNumber: string) {
  await page.goto("/");
  const row = page.locator("tr", { hasText: caseNumber }).first();
  await expect(row).toBeVisible();
  await row.getByRole("link", { name: /open/i }).click();
  await expect(page).toHaveURL(/\/cases\/.+/);
}

test("Sprint 1 happy path: create, admit, discharge, start and complete PBEF", async ({
  page,
  request,
}) => {
  const suffix = uniqueId();
  const registrationUser = `reg-e2e-${suffix}`;
  const wardUser = `ward-e2e-${suffix}`;
  const claimsUser = `claims-e2e-${suffix}`;
  const caseNumber = `CASE-E2E-${suffix}`;
  const patientId = `PAT-E2E-${suffix}`;

  await registerUser(request, registrationUser, "REGISTRATION");
  await registerUser(request, wardUser, "WARD");
  await registerUser(request, claimsUser, "CLAIMS");

  await login(page, registrationUser);
  await page.goto("/cases/new");
  await page.getByLabel("Patient ID").fill(patientId);
  await page.getByLabel("Case Number").fill(caseNumber);
  await page.getByLabel("Patient Name").fill("Playwright Sprint One");
  await page.getByLabel("PhilHealth PIN").fill("999999999999");
  await page.getByLabel("Membership Category").fill("Direct Contributor");
  await page.getByLabel("Initial Eligibility Check").fill("Eligible");
  await page.getByLabel("Attending Physician").fill("Dr. E2E");
  await page.getByLabel("Ward / Unit").fill("Ward E2E");
  await page.getByLabel("Admission Date").fill("2026-03-30");
  await page.getByRole("button", { name: "Create Case" }).click();
  await expect(page.getByText("Case created successfully.")).toBeVisible();

  await signOut(page);

  await login(page, wardUser);
  await openCaseFromDashboard(page, caseNumber);
  await page.getByRole("button", { name: "Move to IN-HOUSE" }).click();
  await expect(page.getByText("Case moved to IN-HOUSE.")).toBeVisible();
  await expect(page.locator(".detail-status-card span")).toHaveText("IN-HOUSE");

  await page.getByLabel("Discharge Date").fill("2026-03-31");
  await page.getByRole("button", { name: "Mark DISCHARGED" }).click();
  await expect(page.getByText("Case marked as DISCHARGED.")).toBeVisible();
  await expect(page.locator(".detail-status-card span")).toHaveText(
    "DISCHARGED",
  );

  await signOut(page);

  await login(page, claimsUser);
  await openCaseFromDashboard(page, caseNumber);
  await page.getByRole("button", { name: "Start PBEF" }).click();
  await expect(page.getByText("Case moved to PBEF IN PROGRESS.")).toBeVisible();
  await expect(page.locator(".detail-status-card span")).toHaveText(
    "FOR CLAIMS PREPARATION",
  );
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "PBEF IN PROGRESS",
  );

  await page.getByRole("button", { name: "Mark PBEF DONE" }).click();
  await expect(page.getByText("Case moved to PBEF DONE.")).toBeVisible();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "PBEF DONE",
  );
});

test("Sprint 2 happy path: completeness, scanning, final review to ready for transmittal", async ({
  page,
  request,
}) => {
  const suffix = `${uniqueId()}-happy`;
  const registrationUser = `reg-e2e-${suffix}`;
  const wardUser = `ward-e2e-${suffix}`;
  const claimsUser = `claims-e2e-${suffix}`;
  const supervisorUser = `sup-e2e-${suffix}`;

  await registerUser(request, registrationUser, "REGISTRATION");
  await registerUser(request, wardUser, "WARD");
  await registerUser(request, claimsUser, "CLAIMS");
  await registerUser(request, supervisorUser, "CLAIMS_SUPERVISOR");

  const { caseNumber } = await apiCreateCaseAtPbefDone(request, suffix, {
    registration: registrationUser,
    ward: wardUser,
    claims: claimsUser,
  });

  await login(page, supervisorUser);
  await openCaseFromDashboard(page, caseNumber);
  await page.getByRole("button", { name: "Queue Completeness" }).click();
  await expect(
    page.getByText("Case moved to FOR COMPLETENESS CHECK."),
  ).toBeVisible();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "FOR COMPLETENESS CHECK",
  );

  await page.getByRole("button", { name: "Mark COMPLETE" }).click();
  await expect(page.getByText("Case marked as COMPLETE.")).toBeVisible();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "COMPLETE",
  );

  await signOut(page);

  await login(page, claimsUser);
  await openCaseFromDashboard(page, caseNumber);
  await page.getByRole("button", { name: "Start Scanning" }).click();
  await expect(page.getByText("Case moved to FOR SCANNING.")).toBeVisible();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "FOR SCANNING",
  );

  await page.getByRole("button", { name: "Mark SCANNED" }).click();
  await expect(page.getByText("Case marked as SCANNED.")).toBeVisible();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "SCANNED",
  );

  await signOut(page);

  await login(page, supervisorUser);
  await openCaseFromDashboard(page, caseNumber);
  await page.getByRole("button", { name: "Start Final Review" }).click();
  await expect(page.getByText("Case moved to FOR FINAL REVIEW.")).toBeVisible();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "FOR FINAL REVIEW",
  );

  await page.getByLabel("Batch Reference").fill(`BATCH-${suffix}`);
  await page
    .getByRole("button", { name: "Mark READY FOR TRANSMITTAL" })
    .click();
  await expect(
    page.getByText("Case marked as READY FOR TRANSMITTAL."),
  ).toBeVisible();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "READY FOR TRANSMITTAL",
  );
});

test("Sprint 2 deficiency path: remarks required and scanning blocked while deficient", async ({
  page,
  request,
}) => {
  const suffix = `${uniqueId()}-def`;
  const registrationUser = `reg-e2e-${suffix}`;
  const wardUser = `ward-e2e-${suffix}`;
  const claimsUser = `claims-e2e-${suffix}`;
  const supervisorUser = `sup-e2e-${suffix}`;

  await registerUser(request, registrationUser, "REGISTRATION");
  await registerUser(request, wardUser, "WARD");
  await registerUser(request, claimsUser, "CLAIMS");
  await registerUser(request, supervisorUser, "CLAIMS_SUPERVISOR");

  const { caseNumber } = await apiCreateCaseAtPbefDone(request, suffix, {
    registration: registrationUser,
    ward: wardUser,
    claims: claimsUser,
  });

  await login(page, supervisorUser);
  await openCaseFromDashboard(page, caseNumber);
  await page.getByRole("button", { name: "Queue Completeness" }).click();
  await expect(
    page.getByText("Case moved to FOR COMPLETENESS CHECK."),
  ).toBeVisible();

  const deficiencyRemarks = page.getByLabel("Deficiency Remarks");
  await expect(deficiencyRemarks).toHaveAttribute("required", "");
  await deficiencyRemarks.fill("Missing supporting document set");
  await page.getByRole("button", { name: "Mark DEFICIENT" }).click();
  await expect(page.getByText("Case marked as DEFICIENT.")).toBeVisible();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "DEFICIENT",
  );

  await signOut(page);

  await login(page, claimsUser);
  await openCaseFromDashboard(page, caseNumber);
  await expect(
    page.getByRole("button", { name: "Start Scanning" }),
  ).toBeDisabled();
  await expect(
    page.getByText("Available only when case is COMPLETE."),
  ).toBeVisible();
});

test("Sprint 3 happy path: transmit, monitoring updates, payment, and close", async ({
  page,
  request,
}) => {
  const suffix = `${uniqueId()}-s3happy`;
  const registrationUser = `reg-e2e-${suffix}`;
  const wardUser = `ward-e2e-${suffix}`;
  const claimsUser = `claims-e2e-${suffix}`;
  const supervisorUser = `sup-e2e-${suffix}`;
  const monitoringUser = `mon-e2e-${suffix}`;

  await registerUser(request, registrationUser, "REGISTRATION");
  await registerUser(request, wardUser, "WARD");
  await registerUser(request, claimsUser, "CLAIMS");
  await registerUser(request, supervisorUser, "CLAIMS_SUPERVISOR");
  await registerUser(request, monitoringUser, "MONITORING");

  const { caseNumber } = await apiCreateCaseAtReadyForTransmittal(
    request,
    suffix,
    {
      registration: registrationUser,
      ward: wardUser,
      claims: claimsUser,
      supervisor: supervisorUser,
    },
  );

  await login(page, claimsUser);
  await openCaseFromDashboard(page, caseNumber);
  await page.getByLabel("PhilHealth Branch").fill("PHIC Main");
  await page.getByLabel("Reference Number").fill(`REF-${suffix}`);
  await page.getByLabel("Proof of Transmittal").fill("proof-bucket/path");
  await page.getByLabel("Transmitted By").fill("Liaison User");
  await page.getByRole("button", { name: "Mark TRANSMITTED" }).click();
  await expect(page.getByText("Case marked as TRANSMITTED.")).toBeVisible();
  await expect(page.locator(".detail-status-card span")).toHaveText(
    "TRANSMITTED",
  );

  await signOut(page);

  await login(page, monitoringUser);
  await openCaseFromDashboard(page, caseNumber);
  await page.getByLabel("Monitoring Status").selectOption("RECEIVED BY PHIC");
  await page.getByLabel("Monitoring Remarks").fill("received");
  await page.getByRole("button", { name: "Apply Monitoring Update" }).click();
  await expect(page.getByText("Monitoring status updated.")).toBeVisible();
  await expect(page.locator(".detail-status-card span")).toHaveText(
    "FOR MONITORING",
  );
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "RECEIVED BY PHIC",
  );

  await page.getByLabel("Monitoring Status").selectOption("IN PROCESS");
  await page.getByLabel("Monitoring Remarks").fill("in process");
  await page.getByRole("button", { name: "Apply Monitoring Update" }).click();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "IN PROCESS",
  );

  await page.getByLabel("Monitoring Status").selectOption("APPROVED");
  await page.getByLabel("Monitoring Remarks").fill("approved");
  await page.getByRole("button", { name: "Apply Monitoring Update" }).click();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "APPROVED",
  );

  await page.getByLabel("Monitoring Status").selectOption("PAID / COLLECTED");
  await page.getByLabel("Payment Reference").fill(`PAY-${suffix}`);
  await page.getByLabel("Monitoring Remarks").fill("paid");
  await page.getByRole("button", { name: "Apply Monitoring Update" }).click();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "PAID / COLLECTED",
  );

  await page.getByRole("button", { name: "Mark CLOSED" }).click();
  await expect(page.getByText("Case marked as CLOSED.")).toBeVisible();
  await expect(page.locator(".detail-status-card span")).toHaveText("CLOSED");
});

test("Sprint 3 reroute path: returned claim rerouted back to preparation", async ({
  page,
  request,
}) => {
  const suffix = `${uniqueId()}-s3ret`;
  const registrationUser = `reg-e2e-${suffix}`;
  const wardUser = `ward-e2e-${suffix}`;
  const claimsUser = `claims-e2e-${suffix}`;
  const supervisorUser = `sup-e2e-${suffix}`;
  const monitoringUser = `mon-e2e-${suffix}`;

  await registerUser(request, registrationUser, "REGISTRATION");
  await registerUser(request, wardUser, "WARD");
  await registerUser(request, claimsUser, "CLAIMS");
  await registerUser(request, supervisorUser, "CLAIMS_SUPERVISOR");
  await registerUser(request, monitoringUser, "MONITORING");

  const { caseNumber } = await apiCreateCaseAtReadyForTransmittal(
    request,
    suffix,
    {
      registration: registrationUser,
      ward: wardUser,
      claims: claimsUser,
      supervisor: supervisorUser,
    },
  );

  await login(page, claimsUser);
  await openCaseFromDashboard(page, caseNumber);
  await page.getByLabel("PhilHealth Branch").fill("PHIC Main");
  await page.getByLabel("Reference Number").fill(`REF-${suffix}`);
  await page.getByLabel("Proof of Transmittal").fill("proof/path");
  await page.getByLabel("Transmitted By").fill("Liaison User");
  await page.getByRole("button", { name: "Mark TRANSMITTED" }).click();
  await expect(page.locator(".detail-status-card span")).toHaveText(
    "TRANSMITTED",
  );

  await signOut(page);

  await login(page, monitoringUser);
  await openCaseFromDashboard(page, caseNumber);
  const monitoringCard = page
    .locator("section.action-card", {
      has: page.getByRole("heading", { name: "Monitoring Update" }),
    })
    .first();
  await page
    .getByLabel("Monitoring Status")
    .selectOption("RETURNED / WITH DEFICIENCY");
  await monitoringCard.getByLabel("Action Date").fill("2026-04-06");
  await page.getByLabel("Monitoring Remarks").fill("Missing document");
  await page.getByRole("button", { name: "Apply Monitoring Update" }).click();
  await expect(page.getByText("Monitoring status updated.")).toBeVisible();
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "RETURNED / WITH DEFICIENCY",
  );

  await page.getByLabel("Target Stage").selectOption("FOR SCANNING");
  await page.getByLabel("Reroute Reason").fill("Reprocess for correction");
  await page.getByRole("button", { name: "Reroute To Preparation" }).click();
  await expect(page.getByText("Case rerouted to preparation.")).toBeVisible();
  await expect(page.locator(".detail-status-card span")).toHaveText(
    "FOR CLAIMS PREPARATION",
  );
  await expect(page.locator(".detail-status-card strong")).toHaveText(
    "FOR SCANNING",
  );
});

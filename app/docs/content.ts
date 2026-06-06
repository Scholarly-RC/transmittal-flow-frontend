export const DOC_SECTIONS = [
  {
    id: "workflow-overview",
    title: "End-to-End Workflow Overview",
    intro:
      "The live app groups work into seven main stages. Claims preparation and monitoring each use more detailed sub-statuses inside the stage.",
  },
  {
    id: "requirements",
    title: "What Is Required Before Moving To The Next Step",
    intro:
      "This is the quickest reference for progression rules. If the required output is missing, the case should stay in its current stage.",
  },
] as const;

export const MAIN_FLOW = [
  "REGISTERED",
  "IN-HOUSE",
  "DISCHARGED",
  "FOR CLAIMS PREPARATION",
  "TRANSMITTED",
  "FOR MONITORING",
  "CLOSED",
] as const;

export const PREPARATION_FLOW = [
  "PBEF IN PROGRESS",
  "FOR COMPLETENESS CHECK",
  "COMPLETE",
  "FOR SCANNING",
  "SCANNED",
  "FOR FINAL REVIEW",
  "READY FOR TRANSMITTAL",
] as const;

export const MONITORING_FLOW = [
  "RECEIVED BY PHIC",
  "IN PROCESS",
  "RETURNED / WITH DEFICIENCY",
  "APPROVED",
  "PAID / COLLECTED",
] as const;

export const REQUIREMENT_ROWS = [
  {
    from: "REGISTERED",
    to: "IN-HOUSE",
    owner: "WARD",
    required: "The case must already exist as REGISTERED.",
  },
  {
    from: "IN-HOUSE",
    to: "DISCHARGED",
    owner: "WARD",
    required: "A discharge action and discharge date must be recorded.",
  },
  {
    from: "DISCHARGED",
    to: "PBEF IN PROGRESS",
    owner: "CLAIMS",
    required:
      "Claims staff must begin preparation after discharge is complete.",
  },
  {
    from: "PBEF IN PROGRESS",
    to: "FOR COMPLETENESS CHECK",
    owner: "CLAIMS",
    required:
      "PBEF work must be finished and submitted for review. In the current flow, the case then appears in FOR COMPLETENESS CHECK.",
  },
  {
    from: "FOR COMPLETENESS CHECK",
    to: "COMPLETE",
    owner: "CLAIMS_SUPERVISOR",
    required:
      "Supervisor completeness review must pass. If it fails, the case becomes DEFICIENT instead of moving forward.",
  },
  {
    from: "COMPLETE",
    to: "FOR SCANNING",
    owner: "CLAIMS",
    required: "The completeness outcome must be COMPLETE.",
  },
  {
    from: "FOR SCANNING",
    to: "SCANNED",
    owner: "CLAIMS",
    required: "Scanning must be finished.",
  },
  {
    from: "SCANNED",
    to: "FOR FINAL REVIEW",
    owner: "CLAIMS_SUPERVISOR",
    required: "The scanned packet must be ready for final review.",
  },
  {
    from: "FOR FINAL REVIEW",
    to: "READY FOR TRANSMITTAL",
    owner: "CLAIMS_SUPERVISOR",
    required:
      "Final review must be completed. Batch reference details may also be recorded here.",
  },
  {
    from: "READY FOR TRANSMITTAL",
    to: "TRANSMITTED",
    owner: "LIAISON or CLAIMS",
    required:
      "Date transmitted, mode of transmittal, PhilHealth branch, reference number, and transmitted-by details are required.",
  },
  {
    from: "TRANSMITTED",
    to: "RECEIVED BY PHIC / IN PROCESS / RETURNED / WITH DEFICIENCY / APPROVED / PAID / COLLECTED",
    owner: "MONITORING",
    required:
      "Monitoring status and action date are required. Returned cases need remarks. Paid cases need a payment reference.",
  },
  {
    from: "RECEIVED BY PHIC",
    to: "IN PROCESS",
    owner: "MONITORING",
    required: "Monitoring status and action date are required.",
  },
  {
    from: "RECEIVED BY PHIC / IN PROCESS",
    to: "RETURNED / WITH DEFICIENCY / APPROVED / PAID / COLLECTED",
    owner: "MONITORING",
    required:
      "Monitoring status and action date are required. Returned cases need remarks. Paid cases need a payment reference.",
  },
  {
    from: "APPROVED",
    to: "PAID / COLLECTED",
    owner: "MONITORING",
    required:
      "Payment or collection must be confirmed, with payment reference recorded.",
  },
  {
    from: "RETURNED / WITH DEFICIENCY",
    to: "PBEF IN PROGRESS / FOR COMPLETENESS CHECK / FOR SCANNING / FOR FINAL REVIEW",
    owner: "CLAIMS / CLAIMS_SUPERVISOR / MONITORING",
    required:
      "The case must be rerouted back to the correct preparation stage before work can resume.",
  },
  {
    from: "PAID / COLLECTED",
    to: "CLOSED",
    owner: "MONITORING",
    required:
      "Payment or collection must already be recorded before closure. CLOSED is a separate close action, not a monitoring status option.",
  },
] as const;

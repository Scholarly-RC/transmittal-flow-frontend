"use client";

import { useState } from "react";
import { uploadDocumentAction } from "@/app/actions/documents";
import { transmitCaseAction } from "@/app/actions/cases";
import { canTransmit, todayDateString, type ActionProps } from "../../lib";

export function TransmitAction({ caseId, detail, user }: ActionProps) {
  const canRun = canTransmit(detail, user);
  const isRightRole = user.role === "LIAISON" || user.role === "CLAIMS";

  const [uploadState, setUploadState] = useState<
    "idle" | "uploading" | "done" | "error"
  >("idle");
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadState("uploading");
    setUploadError(null);
    setDocumentId(null);
    setUploadedFilename(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("case_id", caseId);
    formData.append("document_type", "PROOF_OF_TRANSMITTAL");

    try {
      const result = await uploadDocumentAction(formData);
      setDocumentId(result.id);
      setUploadedFilename(result.original_filename);
      setUploadState("done");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
      setUploadState("error");
    }
  }

  return (
    <section
      id="action-transmit"
      className={`action-card action-card-double${canRun ? "" : " is-unavailable"}`}
    >
      <h3>Transmit Case</h3>
      <p>READY FOR TRANSMITTAL to TRANSMITTED (LIAISON or CLAIMS)</p>
      <form action={transmitCaseAction}>
        <input type="hidden" name="case_id" value={caseId} />
        <label>
          Date Transmitted
          <input
            type="date"
            name="date_transmitted"
            defaultValue={todayDateString()}
            required
          />
        </label>
        <label>
          Mode of Transmittal
          <select name="mode_of_transmittal" defaultValue="eClaims">
            <option value="eClaims">eClaims</option>
            <option value="Physical">Physical</option>
            <option value="Both">Both</option>
          </select>
        </label>
        <label>
          PhilHealth Branch
          <input name="philhealth_branch" required />
        </label>
        <label>
          Reference Number
          <input name="reference_number" required />
        </label>
        <label>
          Acknowledgement Details
          <input name="acknowledgement_details" />
        </label>

        <label>
          Proof of Transmittal (File)
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
          />
        </label>
        {uploadState === "uploading" && (
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted, #888)" }}>
            Uploading&hellip;
          </p>
        )}
        {uploadState === "done" && uploadedFilename && (
          <p style={{ fontSize: "0.85rem", color: "green" }}>
            &#10003; {uploadedFilename}
          </p>
        )}
        {uploadState === "error" && uploadError && (
          <p style={{ fontSize: "0.85rem", color: "red" }}>{uploadError}</p>
        )}

        {documentId && (
          <input type="hidden" name="document_id" value={documentId} />
        )}

        {!documentId && (
          <label>
            Proof of Transmittal (Text)
            <input
              name="proof_of_transmittal"
              placeholder="Or enter reference text if no file"
            />
          </label>
        )}

        <label>
          Transmitted By
          <input name="transmitted_by" required />
        </label>
        <label>
          Remarks
          <input name="remarks" />
        </label>
        <button
          type="submit"
          disabled={!canRun || uploadState === "uploading"}
        >
          Mark TRANSMITTED
        </button>
      </form>
      {!canRun && (
        <p className="action-hint">
          {isRightRole &&
          detail.workflow.main_status === "FOR CLAIMS PREPARATION"
            ? "Available only when case is READY FOR TRANSMITTAL."
            : "Requires LIAISON or CLAIMS role."}
        </p>
      )}
    </section>
  );
}

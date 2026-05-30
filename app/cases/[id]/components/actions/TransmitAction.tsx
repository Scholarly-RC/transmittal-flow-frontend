"use client";

import { useState } from "react";
import { transmitCaseAction } from "@/app/actions/cases";
import { uploadDocumentAction } from "@/app/actions/documents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type ActionProps, canTransmit, todayDateString } from "../../lib";

export function TransmitAction({ caseId, detail, user }: ActionProps) {
  const canRun = canTransmit(detail, user);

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
      <h3>Record Transmittal</h3>
      <p>Record the submission of this case to PhilHealth</p>
      <form action={transmitCaseAction}>
        <Input type="hidden" name="case_id" value={caseId} />
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Date Transmitted
          <Input
            type="date"
            name="date_transmitted"
            defaultValue={todayDateString()}
            required
            className="input-soft"
          />
        </Label>
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Mode of Transmittal
          <Select name="mode_of_transmittal" defaultValue="eClaims">
            <SelectTrigger className="input-soft h-[2.25rem] w-full">
              <SelectValue placeholder="Mode of transmittal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="eClaims">eClaims</SelectItem>
              <SelectItem value="Physical">Physical</SelectItem>
              <SelectItem value="Both">Both</SelectItem>
            </SelectContent>
          </Select>
        </Label>
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          PhilHealth Branch
          <Input name="philhealth_branch" required className="input-soft" />
        </Label>
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Reference Number
          <Input name="reference_number" required className="input-soft" />
        </Label>
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Acknowledgement Details
          <Input name="acknowledgement_details" className="input-soft" />
        </Label>

        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Proof of Transmittal (File)
          <Input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="input-soft"
          />
        </Label>
        {uploadState === "uploading" && (
          <p className="text-[0.85rem] text-muted">Uploading&hellip;</p>
        )}
        {uploadState === "done" && uploadedFilename && (
          <p className="text-[0.85rem] text-[#355f42]">
            &#10003; {uploadedFilename}
          </p>
        )}
        {uploadState === "error" && uploadError && (
          <p className="text-[0.85rem] text-[#7b2430]">{uploadError}</p>
        )}

        {documentId && (
          <Input type="hidden" name="document_id" value={documentId} />
        )}

        {!documentId && (
          <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
            Proof of Transmittal (Text)
            <Input
              name="proof_of_transmittal"
              placeholder="Or enter reference text if no file"
              className="input-soft"
            />
          </Label>
        )}

        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Transmitted By
          <Input name="transmitted_by" required className="input-soft" />
        </Label>
        <Label className="grid gap-[0.26rem] font-mono text-[0.74rem] text-muted uppercase">
          Remarks
          <Input name="remarks" className="input-soft" />
        </Label>
        <Button
          type="submit"
          className="btn-primary"
          disabled={!canRun || uploadState === "uploading"}
        >
          Record Transmittal
        </Button>
      </form>
      {!canRun && (
        <p className="mt-[0.15rem] text-[0.78rem] text-[#7b2430]">
          Requires role: LIAISON or CLAIMS. Case must be in: READY FOR
          TRANSMITTAL.
        </p>
      )}
    </section>
  );
}

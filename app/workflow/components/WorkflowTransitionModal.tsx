"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  KanbanPendingTransition,
  KanbanTransitionFormKind,
} from "../types";

type WorkflowTransitionModalProps = {
  pendingTransition: KanbanPendingTransition | null;
  formKind: KanbanTransitionFormKind | null;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (formData: FormData) => void;
};

function WorkflowTransitionModal({
  pendingTransition,
  formKind,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: WorkflowTransitionModalProps) {
  return (
    <AlertDialog open={Boolean(pendingTransition)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Move {pendingTransition?.card.caseNumber} to {pendingTransition?.to}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Fill required transition details before committing this status
            change.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {pendingTransition ? (
          <form action={onSubmit} className="space-y-3">
            {formKind === "discharge" && (
              <>
                <Input
                  name="discharge_date"
                  type="date"
                  required
                  className="input-soft"
                />
                <Input
                  name="discharge_remarks"
                  placeholder="Discharge remarks (optional)"
                  className="input-soft"
                />
              </>
            )}

            {formKind === "pbef_start" && (
              <>
                <Input name="action_date" type="date" className="input-soft" />
                <Input
                  name="remarks"
                  placeholder="Remarks (optional)"
                  className="input-soft"
                />
              </>
            )}

            {formKind === "pbef_complete" && (
              <>
                <Input name="action_date" type="date" className="input-soft" />
                <Input
                  name="remarks"
                  placeholder="Remarks (optional)"
                  className="input-soft"
                />
              </>
            )}

            {formKind === "final_review_ready" && (
              <>
                <Input name="action_date" type="date" className="input-soft" />
                <Input
                  name="batch_reference"
                  placeholder="Batch reference (optional)"
                  className="input-soft"
                />
                <Input
                  name="remarks"
                  placeholder="Remarks (optional)"
                  className="input-soft"
                />
              </>
            )}

            {formKind === "transmit" && (
              <>
                <Input
                  name="date_transmitted"
                  type="date"
                  required
                  className="input-soft"
                />
                <Select name="mode_of_transmittal" required>
                  <SelectTrigger className="input-soft h-9 w-full">
                    <SelectValue placeholder="Mode of transmittal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eClaims">eClaims</SelectItem>
                    <SelectItem value="Physical">Physical</SelectItem>
                    <SelectItem value="Both">Both</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  name="philhealth_branch"
                  placeholder="PhilHealth branch"
                  required
                  className="input-soft"
                />
                <Input
                  name="reference_number"
                  placeholder="Reference number"
                  required
                  className="input-soft"
                />
                <Input
                  name="proof_of_transmittal"
                  placeholder="Proof of transmittal (text reference)"
                  required
                  className="input-soft"
                />
                <Input
                  name="transmitted_by"
                  placeholder="Transmitted by"
                  required
                  className="input-soft"
                />
                <Input
                  name="acknowledgement_details"
                  placeholder="Acknowledgement details (optional)"
                  className="input-soft"
                />
                <Input
                  name="remarks"
                  placeholder="Remarks (optional)"
                  className="input-soft"
                />
              </>
            )}

            {formKind === "monitoring_update" && (
              <>
                <Input
                  name="action_date"
                  type="date"
                  required
                  className="input-soft"
                />
                <Input
                  name="remarks"
                  placeholder="Remarks"
                  className="input-soft"
                />
                {pendingTransition.to === "PAID / COLLECTED" && (
                  <Input
                    name="payment_reference"
                    placeholder="Payment reference"
                    required
                    className="input-soft"
                  />
                )}
              </>
            )}

            {formKind === "close" && (
              <>
                <Input name="action_date" type="date" className="input-soft" />
                <Input
                  name="remarks"
                  placeholder="Remarks (optional)"
                  className="input-soft"
                />
              </>
            )}

            {formKind === "reroute" && (
              <>
                <Input
                  name="action_date"
                  type="date"
                  required
                  className="input-soft"
                />
                <Input
                  name="reroute_reason"
                  placeholder="Reroute reason"
                  required
                  className="input-soft"
                />
              </>
            )}

            <AlertDialogFooter className="pt-2">
              <AlertDialogCancel asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="btn-secondary"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </AlertDialogCancel>
              <Button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving..." : "Confirm"}
              </Button>
            </AlertDialogFooter>
          </form>
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  );
}

export { WorkflowTransitionModal };

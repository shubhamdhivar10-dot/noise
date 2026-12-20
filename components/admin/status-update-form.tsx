"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle, Send, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint, Label, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { updateComplaintStatusAction } from "@/lib/actions/admin";
import { COMPLAINT_STATUSES, STATUS_META, type ComplaintStatus } from "@/lib/constants";

/** Admin control panel: change a complaint's status, add an internal note and send an official response. */
export function StatusUpdateForm({
  complaintId,
  currentStatus,
  referenceCode,
}: {
  complaintId: string;
  currentStatus: ComplaintStatus;
  referenceCode: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  const [status, setStatus] = useState<ComplaintStatus>(currentStatus);
  const [note, setNote] = useState("");
  const [response, setResponse] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const trimmedNote = note.trim();
    const trimmedResponse = response.trim();
    if (status === currentStatus && !trimmedNote && !trimmedResponse) {
      setError("Pick a new status or write a note/response to save an update.");
      return;
    }

    startTransition(async () => {
      const result = await updateComplaintStatusAction({
        complaintId,
        status,
        note: trimmedNote,
        response: trimmedResponse,
      });

      if (!result.ok) {
        setError(result.error ?? "We couldn't update the complaint.");
        setFieldErrors(result.fieldErrors ?? {});
        toast({ title: "Update failed", description: result.error, variant: "error" });
        return;
      }

      setNote("");
      setResponse("");
      setFieldErrors({});
      toast({
        title: "Complaint updated",
        description: `${referenceCode} is now marked as ${STATUS_META[status].label}.`,
        variant: "success",
      });
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="status-select">Status</Label>
        <Select
          id="status-select"
          value={status}
          onChange={(event) => setStatus(event.target.value as ComplaintStatus)}
          disabled={pending}
        >
          {COMPLAINT_STATUSES.map((value) => (
            <option key={value} value={value}>
              {STATUS_META[value].label}
            </option>
          ))}
        </Select>
        <FieldHint>{STATUS_META[status].description}</FieldHint>
      </div>

      <div>
        <Label htmlFor="note-input">Internal note (not shown to the citizen)</Label>
        <Textarea
          id="note-input"
          rows={2}
          maxLength={500}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="e.g. Verified with the local ward office."
          disabled={pending}
        />
        <FieldError message={fieldErrors.note} />
      </div>

      <div>
        <Label htmlFor="response-input">Official response (visible to the citizen)</Label>
        <Textarea
          id="response-input"
          rows={3}
          maxLength={1200}
          value={response}
          onChange={(event) => setResponse(event.target.value)}
          placeholder="e.g. Our team visited the site and the loudspeakers were removed."
          disabled={pending}
        />
        <FieldError message={fieldErrors.response} />
      </div>

      {error ? (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Save update
        </Button>
        <span className="inline-flex items-center gap-1.5 text-xs text-navy-400">
          <ShieldCheck className="h-3.5 w-3.5" /> Changes are logged in the complaint history.
        </span>
      </div>

      {status === "resolved" ? (
        <p className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Marking as resolved records the resolution time used in analytics.
        </p>
      ) : null}
    </form>
  );
}

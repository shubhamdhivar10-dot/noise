import { Check, CircleSlash, Clock, History } from "lucide-react";
import { PROGRESS_FLOW, STATUS_META, type ComplaintStatus } from "@/lib/constants";
import type { StatusHistoryEntry } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

type StepState = "done" | "current" | "upcoming" | "rejected";

function resolveSteps(status: ComplaintStatus, history: StatusHistoryEntry[]) {
  const reached = new Set<ComplaintStatus>(["submitted", ...history.map((entry) => entry.status)]);
  reached.add(status);

  const steps: ComplaintStatus[] = status === "rejected"
    ? [...PROGRESS_FLOW.slice(0, 3), "rejected"]
    : PROGRESS_FLOW;

  return steps.map((step) => {
    let state: StepState = "upcoming";
    if (step === status) {
      state = status === "rejected" ? "rejected" : status === "resolved" ? "done" : "current";
    } else if (reached.has(step)) {
      state = "done";
    }
    return { step, state };
  });
}

/** Horizontal progress stepper + full status history for a single complaint. */
export function ComplaintTimeline({
  status,
  history = [],
  createdAt,
}: {
  status: ComplaintStatus;
  history?: StatusHistoryEntry[];
  createdAt?: string;
}) {
  const steps = resolveSteps(status, history);
  const sorted = [...history].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));

  return (
    <div className="space-y-6">
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0" aria-label="Complaint progress">
        {steps.map(({ step, state }, index) => {
          const meta = STATUS_META[step];
          const Icon = meta.icon;
          const isDone = state === "done";
          const isCurrent = state === "current";
          const isRejected = state === "rejected";

          return (
            <li key={step} className="relative flex gap-3 lg:flex-col lg:items-center lg:gap-2 lg:text-center">
              {index < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-[19px] top-10 h-[calc(100%-24px)] w-0.5 rounded lg:left-1/2 lg:top-[19px] lg:h-0.5 lg:w-[calc(100%-38px)]",
                    isDone ? "bg-emerald-400" : "bg-navy-150 bg-navy-100",
                  )}
                />
              ) : null}
              <span
                className={cn(
                  "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-4 transition-all duration-300",
                  isDone && "bg-emerald-500 text-white ring-emerald-50",
                  isCurrent && "bg-teal-500 text-white ring-teal-50",
                  isRejected && "bg-rose-500 text-white ring-rose-50",
                  state === "upcoming" && "bg-white text-navy-300 ring-navy-50",
                )}
              >
                {isDone ? <Check className="h-5 w-5" /> : isRejected ? <CircleSlash className="h-5 w-5" /> : <Icon className="h-[18px] w-[18px]" />}
              </span>
              <div className="min-w-0 pt-1 lg:pt-0">
                <p
                  className={cn(
                    "text-sm font-semibold",
                    isCurrent && "text-teal-700",
                    isDone && "text-navy-900",
                    isRejected && "text-rose-700",
                    state === "upcoming" && "text-navy-400",
                  )}
                >
                  {meta.label}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-navy-400 lg:mx-auto lg:max-w-[190px]">
                  {isCurrent || isDone || isRejected ? meta.description : "Pending"}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="rounded-2xl border border-navy-100 bg-navy-50/50 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
          <History className="h-4 w-4 text-teal-600" />
          Status history
        </div>
        {sorted.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-navy-500">
            <Clock className="h-4 w-4" />
            Submitted{createdAt ? ` on ${formatDateTime(createdAt)}` : ""}. No further updates yet.
          </p>
        ) : (
          <ol className="mt-4 space-y-4">
            {sorted.map((entry) => (
              <li key={entry.id} className="relative border-l-2 border-navy-200 pl-4 last:pb-0">
                <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-teal-500 ring-4 ring-white" />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StatusBadge status={entry.status} />
                  <span className="text-xs text-navy-400">{formatDateTime(entry.created_at)}</span>
                </div>
                {entry.note ? <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{entry.note}</p> : null}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

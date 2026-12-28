"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Ghost, Clock } from "lucide-react";
import {
  STATUS_LABELS,
  type GhostedSuggestion,
} from "@/lib/domain";
import {
  updateApplicationStatusAction,
  snoozeGhostedSuggestionAction,
} from "@/app/actions/applications";

export function GhostedSuggestionsBanner({
  suggestions,
  thresholdDays,
}: {
  suggestions: GhostedSuggestion[];
  thresholdDays: number;
}) {
  const [isPending, startTransition] = useTransition();

  if (suggestions.length === 0) return null;

  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/80 dark:bg-amber-950/30 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="h-9 w-9 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
          <Ghost className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
            Saran Status Ghosted ({suggestions.length} lamaran ≥ {thresholdDays}{" "}
            hari tanpa kabar)
          </h3>
          <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-0.5">
            Tandai sebagai <strong>Ghosted</strong> agar statistik tanpa kabar
            terpisah rapi dari Rejected maupun lamaran aktif.
          </p>

          <div className="mt-3 space-y-2">
            {suggestions.slice(0, 5).map((item) => (
              <div
                key={item.applicationId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-white dark:bg-zinc-900 border border-amber-200/70 dark:border-zinc-800 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <Link
                    href={`/applications/${item.applicationId}`}
                    className="text-sm font-semibold hover:text-blue-600 truncate block"
                  >
                    {item.companyName} — {item.position}
                  </Link>
                  <p className="text-xs text-slate-500">
                    Status saat ini: {STATUS_LABELS[item.currentStatus]} ·{" "}
                    <span className="font-medium text-amber-700 dark:text-amber-400">
                      {item.daysWithoutUpdate} hari tanpa aktivitas
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await updateApplicationStatusAction({
                          applicationId: item.applicationId,
                          toStatus: "ghosted",
                          note: `Ditandai Ghosted setelah ${item.daysWithoutUpdate} hari tanpa kabar`,
                        });
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-50 transition"
                  >
                    <Ghost className="h-3.5 w-3.5" />
                    Tandai Ghosted
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await snoozeGhostedSuggestionAction(
                          item.applicationId,
                          14
                        );
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-50 transition"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Tunda 14h
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

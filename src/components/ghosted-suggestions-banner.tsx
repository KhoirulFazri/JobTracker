"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Ghost, Clock } from "lucide-react";
import { STATUS_LABELS, type GhostedSuggestion } from "@/lib/domain";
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
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 shadow-2xs">
      <div className="flex items-start gap-3.5">
        <div className="h-9 w-9 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
          <Ghost className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold">
               Tinjau Lamaran Tanpa Kabar
            </h3>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60 tabular-nums">
              {suggestions.length} lamaran &ge; {thresholdDays} hari
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Tandai sebagai <strong>Ghosted</strong> agar statistik tanpa kabar
            terpisah rapi dari penolakan resmi maupun lamaran aktif.
          </p>

          <div className="mt-3.5 space-y-2">
            {suggestions.slice(0, 5).map((item) => (
              <div
                key={item.applicationId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <Link
                    href={`/applications/${item.applicationId}`}
                    className="text-sm font-medium hover:underline truncate block"
                  >
                    {item.companyName} · {item.position}
                  </Link>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Status: {STATUS_LABELS[item.currentStatus]} ·{" "}
                    <span className="font-medium text-zinc-700 dark:text-zinc-300 tabular-nums">
                      {item.daysWithoutUpdate} hari tanpa pembaruan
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
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white disabled:opacity-50 transition"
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
                    className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 transition"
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

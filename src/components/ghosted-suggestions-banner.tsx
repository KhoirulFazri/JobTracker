"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Ghost, Clock, ChevronDown } from "lucide-react";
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
  const [expanded, setExpanded] = useState(suggestions.length <= 2);

  if (suggestions.length === 0) return null;

  return (
    <div className="rounded-2xl glass-panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-8 w-8 rounded-lg glass-subtle text-black dark:text-white flex items-center justify-center shrink-0">
            <Ghost className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold tracking-tight">
                Perlu ditinjau
              </h3>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-800 border border-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/30 tabular-nums">
                {suggestions.length} lamaran &ge; {thresholdDays} hari tanpa
                kabar
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Tandai Ghosted supaya terpisah dari lamaran aktif dan penolakan
              resmi.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg glass-subtle text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition shrink-0"
        >
          {expanded ? "Sembunyikan" : "Lihat daftar"}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {expanded ? (
        <div className="mt-3.5 pt-3.5 border-t border-black/10 dark:border-white/10 space-y-2 anim-fade-up">
          {suggestions.slice(0, 6).map((item) => (
            <div
              key={item.applicationId}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl glass-subtle px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <Link
                  href={`/applications/${item.applicationId}`}
                  className="text-sm font-medium hover:underline truncate block"
                >
                  {item.companyName} · {item.position}
                </Link>
                <p className="text-xs text-neutral-500 mt-0.5 tabular-nums">
                  {STATUS_LABELS[item.currentStatus]} · {item.daysWithoutUpdate}{" "}
                  hari tanpa update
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
                  className="inline-flex items-center gap-1.5 h-8 text-xs font-medium px-3 rounded-lg bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 disabled:opacity-50 transition"
                >
                  <Ghost className="h-3.5 w-3.5" />
                  Ghosted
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
                  className="inline-flex items-center gap-1 h-8 text-xs font-medium px-2.5 rounded-lg glass-subtle hover:bg-black/[0.06] dark:hover:bg-white/[0.1] disabled:opacity-50 transition"
                >
                  <Clock className="h-3.5 w-3.5" />
                  Tunda 14h
                </button>
              </div>
            </div>
          ))}
          {suggestions.length > 6 ? (
            <p className="text-[11px] text-neutral-500 pt-1">
              Menampilkan 6 terlama dari {suggestions.length} lamaran.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

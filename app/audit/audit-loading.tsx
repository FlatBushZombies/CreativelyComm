"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = [
  "Reading your store's public product feed…",
  "Checking SKUs, images and descriptions…",
  "Scoring against Shopify, Amazon, Etsy, TikTok Shop and more…",
  "Finalizing your readiness report…",
];

const STAGE_DELAY_MS = 1600;

/** Multi-stage status shown while the server action fetches, scores and saves the audit (a few seconds for a real store). */
export function AuditLoading() {
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    if (stage >= STAGES.length - 1) return;
    const id = setTimeout(() => setStage((s) => s + 1), STAGE_DELAY_MS);
    return () => clearTimeout(id);
  }, [stage, reduceMotion]);

  return (
    <div className="mx-auto mt-4 w-full max-w-xl rounded-xl border border-border bg-card p-4 text-left card-shadow" role="status">
      <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full w-1/3 rounded-full bg-primary", !reduceMotion && "animate-audit-sweep")} />
      </div>
      <ul className="mt-3 space-y-2">
        {STAGES.map((label, i) => {
          const done = i < stage || reduceMotion;
          const active = i === stage && !reduceMotion;
          return (
            <li
              key={label}
              className={cn(
                "flex items-center gap-2 text-sm transition-colors",
                done ? "text-foreground" : active ? "text-foreground" : "text-muted-foreground/50"
              )}
            >
              {done ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
              ) : active ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-primary" />
              ) : (
                <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-border" />
              )}
              {label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

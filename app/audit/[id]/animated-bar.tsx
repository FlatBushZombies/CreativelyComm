"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const BAR_COLOR = { success: "bg-emerald-500", warning: "bg-amber-500", destructive: "bg-red-500" } as const;

/** A channel-score bar that sweeps in from 0 on mount instead of appearing pre-filled. */
export function AnimatedBar({
  value,
  variant,
  delay = 0,
  className,
}: {
  value: number;
  variant: "success" | "warning" | "destructive";
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [width, setWidth] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = setTimeout(() => setWidth(value), 50 + delay);
    return () => clearTimeout(id);
  }, [value, delay, reduceMotion]);

  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-muted", className)}>
      <div
        className={cn("h-full rounded-full transition-[width] duration-700 ease-out", BAR_COLOR[variant])}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

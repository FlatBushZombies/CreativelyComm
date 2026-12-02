"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const RING_COLOR = { success: "#10b981", warning: "#f59e0b", destructive: "#ef4444" } as const;

interface ScoreRingProps {
  score: number;
  variant: "success" | "warning" | "destructive";
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/** Circular score meter that sweeps in and counts up on mount — the one-glance verdict for the audit. */
export function ScoreRing({ score, variant, size = 168, strokeWidth = 12, className }: ScoreRingProps) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(reduceMotion ? score : 0);
  const [progress, setProgress] = useState(reduceMotion ? score : 0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(score);
      setProgress(score);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration);
      const eased = easeOutQuint(t);
      setDisplay(Math.round(eased * score));
      setProgress(eased * score);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score, reduceMotion]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress / 100);
  const color = RING_COLOR[variant];

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border)" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-5xl font-medium leading-none" style={{ color }}>
          {display}
        </span>
        <span className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">ready</span>
      </div>
    </div>
  );
}

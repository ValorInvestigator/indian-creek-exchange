"use client";

import { useEffect, useRef, useState } from "react";

const HERO_KEYWORDS = ["FENCING.", "DECKING.", "SIDING.", "TIMBERS."] as const;

export function HeroKineticWord() {
  const [index, setIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let swapTimeout: ReturnType<typeof setTimeout> | null = null;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      swapTimeout = setTimeout(() => {
        setIndex((prev) => (prev + 1) % HERO_KEYWORDS.length);
        setIsTransitioning(false);
      }, 220);
    }, 2600);

    return () => {
      clearInterval(interval);
      if (swapTimeout) clearTimeout(swapTimeout);
    };
  }, []);

  return (
    <>
      <span className="sr-only"> Fencing, Decking, Siding, and Timbers.</span>
      <span
        className="block min-h-[1.15em] text-amber-400"
        aria-hidden="true"
      >
        <span
          className={`inline-block transition-all duration-200 ease-out will-change-transform ${
            isTransitioning
              ? "opacity-0 -translate-y-2"
              : "opacity-100 translate-y-0"
          }`}
        >
          {HERO_KEYWORDS[index]}
        </span>
      </span>
    </>
  );
}

interface AnimatedStatProps {
  target?: number;
  suffix?: string;
}

export function AnimatedStat({
  target = 50,
  suffix = "+",
}: AnimatedStatProps) {
  const [displayValue, setDisplayValue] = useState<number>(target);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || hasAnimatedRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || hasAnimatedRef.current) return;

        hasAnimatedRef.current = true;
        observer.disconnect();

        const startValue = Math.max(1, Math.floor(target * 0.4));
        const durationMs = 850;
        let startTime: number | null = null;

        const tick = (now: number) => {
          if (startTime === null) startTime = now;
          const progress = Math.min((now - startTime) / durationMs, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const nextValue = Math.round(
            startValue + (target - startValue) * eased
          );
          setDisplayValue(nextValue);

          if (progress < 1) {
            rafId = window.requestAnimationFrame(tick);
          }
        };

        rafId = window.requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target]);

  return (
    <div
      ref={containerRef}
      className="text-5xl lg:text-6xl font-bold font-[family-name:var(--font-heading)] text-charcoal mb-2 tabular-nums"
      aria-label={`${target}${suffix}`}
    >
      {displayValue}
      <span className="text-amber-600">{suffix}</span>
    </div>
  );
}

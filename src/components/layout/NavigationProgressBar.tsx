"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = React.useState(0);
  const [visible, setVisible] = React.useState(false);

  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const hideTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const failSafeRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = React.useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (failSafeRef.current) clearTimeout(failSafeRef.current);
    timerRef.current = null;
    hideTimerRef.current = null;
    failSafeRef.current = null;
  }, []);

  const finish = React.useCallback(() => {
    clearTimers();
    setProgress(100);
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 220);
  }, [clearTimers]);

  const start = React.useCallback(() => {
    clearTimers();
    setVisible(true);
    setProgress(18);
    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 50 ? 10 : prev < 75 ? 4 : 1.5;
        return Math.min(88, prev + step);
      });
    }, 180);
    failSafeRef.current = setTimeout(() => {
      finish();
    }, 12000);
  }, [clearTimers, finish]);

  // Complete bar whenever route changes
  const routeKey = `${pathname}?${searchParams?.toString() ?? ""}`;
  const prevRouteRef = React.useRef(routeKey);
  React.useEffect(() => {
    if (prevRouteRef.current !== routeKey) {
      prevRouteRef.current = routeKey;
      finish();
    }
  }, [routeKey, finish]);

  // Start bar immediately on any internal link click
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }
      try {
        const url = new URL(anchor.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        const nextKey = `${url.pathname}?${url.searchParams.toString()}`;
        const curKey = `${window.location.pathname}?${window.location.search.replace(/^\?/, "")}`;
        if (nextKey === curKey) return;
        start();
      } catch {
        // ignore invalid URLs
      }
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, [start, clearTimers]);

  if (!visible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-[100] h-[3px] overflow-hidden bg-transparent"
    >
      <div
        className="bg-royal-wine relative h-full transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: visible ? 1 : 0,
        }}
      >
        <span className="bg-antique-gold absolute top-0 right-0 h-full w-10 shadow-[0_0_8px_#C6A15B]" />
      </div>
    </div>
  );
}

export function NavigationProgressBar() {
  return (
    <React.Suspense fallback={null}>
      <NavigationProgressInner />
    </React.Suspense>
  );
}

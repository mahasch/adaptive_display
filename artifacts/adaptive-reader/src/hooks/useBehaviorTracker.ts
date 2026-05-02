import { useEffect, useRef, useState, useCallback } from "react";

export interface BehaviorMetrics {
  scrollVelocity: number;
  hoverDuration: number;
  tabSwitches: number;
  clicksPerMinute: number;
  deviceType: "mobile" | "tablet" | "desktop";
  timeOfDay: number;
  referrer: string;
  avgSectionReadTime: number;
  observingSeconds: number;
  isReady: boolean;
}

const READY_THRESHOLD = 20;

function getDeviceType(): "mobile" | "tablet" | "desktop" {
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

export function useBehaviorTracker(): BehaviorMetrics {
  const [metrics, setMetrics] = useState<BehaviorMetrics>({
    scrollVelocity: 0,
    hoverDuration: 0,
    tabSwitches: 0,
    clicksPerMinute: 0,
    deviceType: getDeviceType(),
    timeOfDay: new Date().getHours(),
    referrer: document.referrer || "",
    avgSectionReadTime: 0,
    observingSeconds: 0,
    isReady: false,
  });

  const scrollHistory = useRef<{ y: number; t: number }[]>([]);
  const velocitySamples = useRef<number[]>([]);
  const lastScroll = useRef<{ y: number; t: number } | null>(null);
  const hoverStarts = useRef<Map<Element, number>>(new Map());
  const hoverDurations = useRef<number[]>([]);
  const clickTimes = useRef<number[]>([]);
  const sectionTimes = useRef<number[]>([]);
  const sectionObserver = useRef<IntersectionObserver | null>(null);
  const sectionEnterTimes = useRef<Map<Element, number>>(new Map());
  const startTime = useRef(Date.now());
  const tabSwitchCount = useRef(0);

  const computeMetrics = useCallback(() => {
    const now = Date.now();
    const elapsed = (now - startTime.current) / 1000;

    const avgVelocity =
      velocitySamples.current.length > 0
        ? velocitySamples.current.reduce((a, b) => a + b, 0) / velocitySamples.current.length
        : 0;

    const avgHover =
      hoverDurations.current.length > 0
        ? hoverDurations.current.reduce((a, b) => a + b, 0) / hoverDurations.current.length
        : 0;

    const recentClicks = clickTimes.current.filter((t) => now - t < 60000);
    const cpm = recentClicks.length;

    const avgSection =
      sectionTimes.current.length > 0
        ? sectionTimes.current.reduce((a, b) => a + b, 0) / sectionTimes.current.length
        : 0;

    setMetrics((prev) => ({
      ...prev,
      scrollVelocity: Math.round(avgVelocity),
      hoverDuration: Math.round(avgHover),
      clicksPerMinute: cpm,
      avgSectionReadTime: Math.round(avgSection),
      timeOfDay: new Date().getHours(),
      observingSeconds: Math.floor(elapsed),
      isReady: elapsed >= READY_THRESHOLD,
    }));
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const t = Date.now();
      if (lastScroll.current) {
        const dy = Math.abs(y - lastScroll.current.y);
        const dt = (t - lastScroll.current.t) / 1000;
        if (dt > 0 && dt < 0.5) {
          const v = dy / dt;
          velocitySamples.current.push(v);
          if (velocitySamples.current.length > 60) velocitySamples.current.shift();
        }
      }
      lastScroll.current = { y, t };
      scrollHistory.current.push({ y, t });
      if (scrollHistory.current.length > 100) scrollHistory.current.shift();
    };

    const handleMouseOver = (e: MouseEvent) => {
      const el = e.target as Element;
      const article = el.closest("[data-article]");
      if (article && !hoverStarts.current.has(article)) {
        hoverStarts.current.set(article, Date.now());
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const el = e.target as Element;
      const article = el.closest("[data-article]");
      if (article && hoverStarts.current.has(article)) {
        const start = hoverStarts.current.get(article)!;
        const duration = Date.now() - start;
        if (duration > 100) {
          hoverDurations.current.push(duration);
          if (hoverDurations.current.length > 30) hoverDurations.current.shift();
        }
        hoverStarts.current.delete(article);
      }
    };

    const handleClick = () => {
      clickTimes.current.push(Date.now());
      if (clickTimes.current.length > 120) clickTimes.current.shift();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        tabSwitchCount.current += 1;
        setMetrics((prev) => ({ ...prev, tabSwitches: tabSwitchCount.current }));
      }
    };

    sectionObserver.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            sectionEnterTimes.current.set(entry.target, Date.now());
          } else {
            const enterTime = sectionEnterTimes.current.get(entry.target);
            if (enterTime) {
              const timeSpent = (Date.now() - enterTime) / 1000;
              if (timeSpent > 0.5 && timeSpent < 120) {
                sectionTimes.current.push(timeSpent);
                if (sectionTimes.current.length > 20) sectionTimes.current.shift();
              }
              sectionEnterTimes.current.delete(entry.target);
            }
          }
        });
      },
      { threshold: 0.5 }
    );

    const observeSections = () => {
      document.querySelectorAll("[data-article]").forEach((el) => {
        sectionObserver.current?.observe(el);
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mouseover", handleMouseOver, { passive: true });
    window.addEventListener("mouseout", handleMouseOut, { passive: true });
    window.addEventListener("click", handleClick, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const sectionInterval = setInterval(observeSections, 2000);
    const ticker = setInterval(computeMetrics, 1000);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mouseout", handleMouseOut);
      window.removeEventListener("click", handleClick);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearInterval(sectionInterval);
      clearInterval(ticker);
      sectionObserver.current?.disconnect();
    };
  }, [computeMetrics]);

  return metrics;
}

import { useCallback, useEffect, useRef, useState } from "react";

export type EmailViewState = "reading" | "auto-reading" | "summarized" | "engaged";

const SKIM_THRESHOLD_MS = 5000;
const COUNTDOWN_START_MS = 3000;

interface UseEmailTimerOptions {
  emailId: string | null;
  onAutoRead: (emailId: string, timeMs: number) => void;
}

export function useEmailTimer({ emailId, onAutoRead }: UseEmailTimerOptions) {
  const [viewState, setViewState] = useState<EmailViewState>("reading");
  const [countdown, setCountdown] = useState<number | null>(null);
  const openedAt = useRef<number | null>(null);
  const hasScrolled = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const currentEmailId = useRef<string | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null; }
    setCountdown(null);
  }, []);

  const startCountdown = useCallback((emailId: string) => {
    clearTimers();
    const endTime = Date.now() + (SKIM_THRESHOLD_MS - COUNTDOWN_START_MS);
    setCountdown(Math.ceil((endTime - Date.now()) / 1000));

    countdownRef.current = setInterval(() => {
      const remaining = endTime - Date.now();
      if (remaining <= 0) {
        clearTimers();
      } else {
        setCountdown(Math.ceil(remaining / 1000));
      }
    }, 200);

    timerRef.current = setTimeout(() => {
      if (currentEmailId.current === emailId && !hasScrolled.current) {
        const timeSpent = Date.now() - (openedAt.current ?? Date.now());
        setViewState("summarized");
        clearTimers();
        onAutoRead(emailId, timeSpent);
      }
    }, SKIM_THRESHOLD_MS - COUNTDOWN_START_MS);
  }, [clearTimers, onAutoRead]);

  useEffect(() => {
    if (!emailId) {
      clearTimers();
      setViewState("reading");
      setCountdown(null);
      currentEmailId.current = null;
      return;
    }

    currentEmailId.current = emailId;
    openedAt.current = Date.now();
    hasScrolled.current = false;
    setViewState("reading");
    clearTimers();

    const initialTimer = setTimeout(() => {
      if (currentEmailId.current === emailId && !hasScrolled.current) {
        setViewState("auto-reading");
        startCountdown(emailId);
      }
    }, COUNTDOWN_START_MS);

    return () => {
      clearTimeout(initialTimer);
      clearTimers();
    };
  }, [emailId, clearTimers, startCountdown]);

  const onScroll = useCallback(() => {
    if (!hasScrolled.current) {
      hasScrolled.current = true;
      clearTimers();
      setViewState("engaged");
      setCountdown(null);
    }
  }, [clearTimers]);

  const getTimeSpent = useCallback(() => {
    if (!openedAt.current) return 0;
    return Date.now() - openedAt.current;
  }, []);

  return { viewState, countdown, onScroll, getTimeSpent };
}

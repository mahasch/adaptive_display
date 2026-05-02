import { useEffect, useRef, useState } from "react";
import { generateEmail, initialEmails, type Email } from "@/data/emailTemplates";

const MIN_INTERVAL = 15000;
const MAX_INTERVAL = 28000;

export function useEmailStream() {
  const [emails, setEmails] = useState<Email[]>(initialEmails);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleNext = () => {
    const delay = MIN_INTERVAL + Math.random() * (MAX_INTERVAL - MIN_INTERVAL);
    timerRef.current = setTimeout(() => {
      setEmails((prev) => [generateEmail(), ...prev]);
      scheduleNext();
    }, delay);
  };

  useEffect(() => {
    scheduleNext();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const markRead = (id: string) =>
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, isRead: true } : e)));

  const archiveEmail = (id: string) =>
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, isArchived: true, isRead: true } : e)));

  const activeEmails = emails.filter((e) => !e.isArchived);

  return { emails: activeEmails, allEmails: emails, markRead, archiveEmail };
}

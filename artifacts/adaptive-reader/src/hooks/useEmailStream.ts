import { useEffect, useRef, useState } from "react";
import { generateEmail, initialEmails, type Email } from "@/data/emailTemplates";

const INTERVAL = 20000;

export function useEmailStream() {
  const [emails, setEmails] = useState<Email[]>(initialEmails);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;

    const scheduleNext = () => {
      timerRef.current = setTimeout(() => {
        const newEmail = generateEmail();
        setEmails((prev) => [newEmail, ...prev]);
        setTimeout(() => {
          setEmails((prev) =>
            prev.map((e) => (e.id === newEmail.id ? { ...e, isNew: false } : e))
          );
        }, 4000);
        scheduleNext();
      }, INTERVAL);
    };

    scheduleNext();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const markRead = (id: string) =>
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, isRead: true } : e)));

  const archiveEmail = (id: string) =>
    setEmails((prev) =>
      prev.map((e) => (e.id === id ? { ...e, isArchived: true, isRead: true } : e))
    );

  const activeEmails = emails.filter((e) => !e.isArchived);
  const archivedEmails = emails.filter((e) => e.isArchived);

  return { emails: activeEmails, archivedEmails, allEmails: emails, markRead, archiveEmail };
}

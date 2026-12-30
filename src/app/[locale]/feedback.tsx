"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function useFeedback() {
  const [notice, setNotice] = useState<{ text: string; success: boolean } | null>(null);

  useEffect(() => {
    if (!notice?.success) return;
    const timer = window.setTimeout(() => setNotice(null), 2500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function report(text: string) {
    setNotice(text ? { text, success: false } : null);
  }

  function confirmSave(text: string) {
    setNotice({ text, success: true });
  }

  const feedback = notice?.success
    ? createPortal(
        <div className="save-toast" role="status">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20">
            <circle cx="10" cy="10" r="10" fill="#aff1d1" />
            <path d="m5.5 10 3 3 6-6" fill="none" stroke="#164732" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {notice.text}
        </div>,
        document.body,
      )
    : notice && <div role="alert">{notice.text}</div>;

  return [feedback, report, confirmSave] as const;
}

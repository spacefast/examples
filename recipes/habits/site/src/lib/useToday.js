import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { addDays, today, todayKey } from "./date.js";

// Today's key, kept right in a page that stays open past midnight. Timers stop while a
// computer sleeps, so it looks again on the way back and before every click and key press.
export function useToday() {
  const [key, setKey] = useState(todayKey);

  useEffect(() => {
    // flushSync so the click that follows already acts on the new day.
    const check = () => flushSync(() => setKey(todayKey()));
    let timer;
    const waitForMidnight = () => {
      timer = setTimeout(() => {
        check();
        waitForMidnight();
      }, addDays(today(), 1) - new Date());
    };
    waitForMidnight();
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("click", check, true);
    window.addEventListener("keydown", check, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("click", check, true);
      window.removeEventListener("keydown", check, true);
    };
  }, []);

  return key;
}

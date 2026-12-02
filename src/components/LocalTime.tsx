import { useEffect, useState } from "react";
import { personal_info } from "../data/manual_data";
import { useLanguage } from "../i18n/LanguageContext";
import { LOCALES } from "../i18n/language";

const { city, timeZone } = personal_info.location;

// "Recife · 21:14 · probably at the gym", in my time zone, not the visitor's
export default function LocalTime() {
  const { lang, t } = useLanguage();
  const [now, setNow] = useState(() => new Date());

  // Tick on the minute boundary, then every minute after it
  useEffect(() => {
    let interval = 0;
    const timeout = window.setTimeout(
      () => {
        setNow(new Date());
        interval = window.setInterval(() => setNow(new Date()), 60_000);
      },
      60_000 - (Date.now() % 60_000),
    );
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  const parts = new Intl.DateTimeFormat(LOCALES[lang], {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const time = parts.map((part) => part.value).join("");
  const status = t.footer.status.find(({ until }) => hour < until)?.text;

  return (
    <p>
      <span className="sr-only">{t.footer.localTime}: </span>
      {city} · <time className="font-mono font-semibold text-text">{time}</time>{" "}
      · {status}
    </p>
  );
}

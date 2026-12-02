import { useLanguage } from "../i18n/LanguageContext";

// First-screen pitch above the tabs: availability badge and one line on
// what I do, so it reads before anything needs a click
export default function Hero() {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t.hero.status}
      className="flex flex-col items-start gap-3 text-left"
    >
      <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 px-2.5 py-1 bg-surface border-2 border-border shadow-hard-sm text-[14px]">
        <span
          aria-hidden="true"
          className="size-2.5 bg-[#22c55e] border border-ink"
        />
        <span className="font-bold uppercase tracking-[0.02em]">
          {t.hero.status}
        </span>
        <span className="text-text-2">
          {/* The separator only makes sense while the badge fits on one line */}
          <span aria-hidden="true" className="hidden sm:inline">
            ·{" "}
          </span>
          {t.hero.detail}
        </span>
      </p>
      <p className="max-w-[28ch] text-[28px] md:text-[36px] font-bold leading-tight">
        {t.hero.pitch}
      </p>
    </section>
  );
}

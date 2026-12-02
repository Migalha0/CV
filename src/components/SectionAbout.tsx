import type { ReactNode } from "react";
import Grid from "./Grid";
import CopyButton from "./CopyButton";
import { useLanguage } from "../i18n/LanguageContext";
import { personal_info } from "../data/manual_data";
import Highlight from "./Highlight";
import { useInBrazil } from "../scripts/visitorCountry";
import Icon from "./Icon";
import LinkButton from "./LinkButton";
import { TALL } from "../scripts/button_classes";

// "a ==b== c" -> ["a ", <Highlight>b</Highlight>, " c"]; odd split parts are the marked ones
function withHighlights(text: string) {
  return text
    .split("==")
    .map((part, index) =>
      index % 2 ? <Highlight key={index}>{part}</Highlight> : part,
    );
}

// The template's stat box: small label over a bold value
function Stat({
  label,
  children,
  action,
  className = "",
}: {
  label: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    // content-start keeps the label at the top when a neighbour's longer value
    // makes the row taller; items-end still lines the action up with the value
    <div
      className={`flex flex-wrap content-start items-end justify-between gap-x-3 gap-y-2 p-2.5 bg-surface border-2 border-border shadow-hard text-left ${className}`}
    >
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="text-[12px] font-semibold text-text-2">{label}</span>
        <span className="text-[16px] font-bold [overflow-wrap:anywhere]">
          {children}
        </span>
      </div>
      {action}
    </div>
  );
}

export default function SectionAbout() {
  const inBrazil = useInBrazil();
  const { t } = useLanguage();
  const link =
    "underline decoration-2 underline-offset-2 hover:bg-brand-yellow hover:text-ink";
  const panel = "bg-surface border-2 border-border shadow-hard";

  return (
    <>
      <Grid id="who-section" title={t.sections.whoAmI} layout="list">
        <div
          className={`flex flex-col sm:flex-row gap-5 p-4 text-left ${panel}`}
        >
          <img
            src={personal_info.photo}
            alt={t.photoAlt}
            width={600}
            height={834}
            className="shrink-0 w-40 sm:w-48 aspect-[3/4] object-cover border-2 border-ink shadow-hard-sm self-center sm:self-start"
          />
          <div className="flex flex-col gap-3 text-[16px]">
            {t.whoAmI.map((paragraph, index) => (
              <p key={index} className="max-w-[68ch] leading-relaxed">
                {withHighlights(paragraph)}
              </p>
            ))}
          </div>
        </div>
      </Grid>

      <Grid id="what-section" title={t.sections.whatIDo} layout="list">
        {/* Always a 2x2, so the four never break into 3 + 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {t.whatIDo.map((item, index) => (
            <article
              key={index}
              className={`flex flex-col gap-2 p-4 text-left ${panel}`}
            >
              <span
                aria-hidden="true"
                className="font-mono text-[14px] font-bold text-text-2"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-[18px] font-bold leading-snug">
                {item.title}
              </h3>
              <p className="text-[15px] leading-relaxed">
                {withHighlights(item.text)}
              </p>
            </article>
          ))}
        </div>
      </Grid>

      <Grid id="contact-section" title={t.sections.contact} layout="list">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 p-4 text-left ${panel}`}
        >
          <p className="max-w-[52ch] text-[18px] font-semibold leading-snug">
            {t.cta.text}
          </p>
          <div className="flex flex-wrap gap-3">
            <LinkButton href={`mailto:${personal_info.email}`} className={TALL}>
              <Icon name="mail" /> {t.cta.email}
            </LinkButton>
            <LinkButton
              href={personal_info.cv}
              newTab
              label={t.contact.viewCv}
              className={TALL}
            >
              <Icon name="file" /> {t.contact.viewCv} <Icon name="external" />
            </LinkButton>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Stat
            label={t.stats.email}
            action={
              <CopyButton variant="secondary" text={personal_info.email} />
            }
          >
            <a href={`mailto:${personal_info.email}`} className={link}>
              {personal_info.email}
            </a>
          </Stat>
          <Stat label={t.stats.phone}>
            <a
              href={`tel:${personal_info.phone.replace(/[^+\d]/g, "")}`}
              aria-label={t.contact.callLabel(personal_info.phone)}
              className={`${link} font-mono font-semibold`}
            >
              {personal_info.phone}
            </a>
          </Stat>
          {/* Visitors in Brazil don't see the move abroad; Availability
              then fills the row so the grid has no gap */}
          <Stat
            label={t.stats.availability}
            className={inBrazil ? "sm:col-span-2" : ""}
          >
            {t.stats.workModes}
          </Stat>
          {!inBrazil && (
            <Stat label={t.stats.relocation}>{t.stats.relocationValue}</Stat>
          )}
        </div>
      </Grid>
    </>
  );
}

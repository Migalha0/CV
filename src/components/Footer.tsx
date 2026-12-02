import Icon from "./Icon";
import LinkButton from "./LinkButton";
import LocalTime from "./LocalTime";
import { useLanguage } from "../i18n/LanguageContext";

// Plain bar like the header: full-width surface, content in the page column
export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-surface border-t-2 border-border">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 w-full max-w-5xl mx-auto px-4 py-3 md:px-8 text-[14px] text-text-2 text-left">
        <div className="flex flex-col gap-0.5">
          <LocalTime />
          <span>{t.footer.builtWith}</span>
        </div>
        <LinkButton href="https://github.com/Migalha0/CV">
          {t.footer.source} <Icon name="external" />
        </LinkButton>
      </div>
    </footer>
  );
}

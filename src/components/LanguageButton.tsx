import { useLanguage } from "../i18n/LanguageContext";
import { LANGS, LOCALES, type Lang } from "../i18n/language";
import Dropdown from "./Dropdown";
import Flag from "./Flag";

// Each option is named in its own language, so a visitor who can't read the
// current one still finds theirs (screen readers switch voice via lang)
const NAMES: Record<Lang, string> = { en: "English", pt: "Português" };

// Language picker: the current flag and code, opening a list of languages
export default function LanguageButton() {
  const { lang, setLang, t } = useLanguage();

  return (
    <Dropdown
      label={t.language.label}
      value={lang}
      onChange={setLang}
      options={LANGS.map((option) => ({
        value: option,
        lang: LOCALES[option],
        label: (
          <>
            <Flag lang={option} className="outline-1 outline-black/20" />
            {NAMES[option]}
          </>
        ),
      }))}
      renderValue={(value) => (
        <>
          <Flag lang={value} className="outline-1 outline-black/20" />
          {value.toUpperCase()}
        </>
      )}
    />
  );
}

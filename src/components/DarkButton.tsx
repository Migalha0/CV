import useTheme from "../hooks/useTheme";
import { useLanguage } from "../i18n/LanguageContext";
import { buttonClasses } from "../scripts/button_classes";
import Icon from "./Icon";

export default function DarkButton() {
  const { dark, toggle } = useTheme();
  const { t } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      // Fixed name + pressed state; a label that flips too would contradict it
      aria-label={t.theme.label}
      title={t.theme.label}
      className={`${buttonClasses("primary")} w-8.5! h-8.5 px-0! py-0!`}
    >
      <Icon name={dark ? "sun" : "moon"} size={16} />
    </button>
  );
}

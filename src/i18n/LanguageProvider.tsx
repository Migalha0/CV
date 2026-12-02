import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  decodeChanges,
  snapshotText,
  type TextSnapshot,
} from "../scripts/textDecode";
import { LanguageContext } from "./LanguageContext";
import { detectLang, LOCALES, STORAGE_KEY, type Lang } from "./language";
import { translations } from "./translations";

export default function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(detectLang);
  // The page's texts just before a switch, decoded into the new language after
  const beforeRef = useRef<TextSnapshot | null>(null);

  // Only an explicit pick is saved, so visitors who never touch the toggle
  // keep following their browser language
  const setLang = useCallback((next: Lang) => {
    const root = document.getElementById("root");
    if (root) beforeRef.current = snapshotText(root);
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The choice just won't persist across visits
    }
  }, []);

  const t = translations[lang];

  // The new language is in the DOM but not yet painted: start every changed
  // text from its old wording so it decodes into the new one
  useLayoutEffect(() => {
    const root = document.getElementById("root");
    const before = beforeRef.current;
    beforeRef.current = null;
    if (root && before) decodeChanges(root, before);
  }, [lang]);

  useEffect(() => {
    document.documentElement.lang = LOCALES[lang];
    document.title = t.meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t.meta.description);
  }, [lang, t]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

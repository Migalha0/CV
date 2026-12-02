import DotField from "./components/DotField.tsx";
import SectionAbout from "./components/SectionAbout.tsx";
import SectionProject from "./components/SectionProject.tsx";
import { useEffect, useMemo, useState } from "react";
import SectionExperience from "./components/SectionExperience.tsx";
import SectionSkills from "./components/SectionSkills.tsx";
import Tabs from "./components/Tabs.tsx";
import Hero from "./components/Hero.tsx";
import { loadProjects } from "./scripts/projects.ts";
import type { Theme } from "./types/Theme.ts";
import Footer from "./components/Footer.tsx";
import Header from "./components/Header.tsx";
import { useLanguage } from "./i18n/LanguageContext.ts";

function App() {
  const { t } = useLanguage();

  const [theme, setTheme] = useState<Theme>(() => {
    // Storage can be blocked (strict privacy modes), which throws on access
    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem("theme");
    } catch {
      // Falls back to the system preference
    }

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    try {
      localStorage.setItem("theme", theme);
    } catch {
      // The choice just won't persist across visits
    }
  }, [theme]);

  // Start loading the projects (and their preview images) right away, so the
  // Projects tab is usually ready by the time a visitor opens it
  useEffect(() => {
    loadProjects().catch(() => {
      // The tab shows its own error and retries when opened
    });
  }, []);

  // Ids double as the URL hash (/#projects); stable across renders so the
  // tabs' hashchange listener isn't re-added every time
  const tabs = useMemo(
    () => [
      { id: "personal", label: t.tabs.personal, content: <SectionAbout /> },
      {
        id: "experience",
        label: t.tabs.experience,
        content: <SectionExperience />,
      },
      { id: "skills", label: t.tabs.skills, content: <SectionSkills /> },
      { id: "projects", label: t.tabs.projects, content: <SectionProject /> },
    ],
    [t],
  );

  return (
    <div
      className="flex flex-col font-poppins text-text bg-background min-h-screen
    touch-pan-y touch-pinch-zoom md:touch-auto
    selection:bg-brand-yellow selection:text-ink"
    >
      {/* First focusable element, so keyboard users can jump past the header */}
      <a
        href="#content"
        className="
          sr-only focus:not-sr-only
          focus:fixed focus:top-4 focus:left-4 focus:z-50
          focus:px-3 focus:py-2
          focus:bg-brand-yellow focus:text-ink focus:font-bold focus:border-2 focus:border-ink
        "
      >
        {t.skipToContent}
      </a>

      <Header theme={theme} setTheme={setTheme} />

      {/* flex-1 down the chain so the dots fill the space above the footer,
          which then sits at the bottom on short tabs */}
      <div className="flex flex-col flex-1 min-w-0">
        <DotField>
          <div className="flex flex-col flex-1 w-full max-w-5xl mx-auto p-4 md:p-8">
            <main
              id="content"
              tabIndex={-1}
              className="flex flex-col flex-1 min-w-0 scroll-mt-4 focus:outline-none"
            >
              <div className="flex flex-col gap-8">
                <Hero />
                <Tabs tabs={tabs} label={t.tabs.label} />
              </div>
            </main>
          </div>
        </DotField>
      </div>

      <Footer />
    </div>
  );
}

export default App;

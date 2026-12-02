import Icon from "./Icon";
import { useEffect, useState } from "react";

import Grid from "./Grid";
import Card from "./Card";
import BlockCursor from "./BlockCursor";

import { personal_info, project_tags } from "../data/manual_data";
import { loadProjects, peekProjects } from "../scripts/projects";
import { extractTags, mergeTags } from "../scripts/parse_tags";
import { useLanguage } from "../i18n/LanguageContext";

import type { Repository } from "../types/Repository";

// "UK_Crime_Map" -> "UK Crime Map"
function displayName(name: string) {
  return name.replace(/[_-]+/g, " ").trim();
}

function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="
        flex flex-col gap-3 w-full h-48 p-4
        bg-surface border-2 border-border shadow-hard
        animate-pulse motion-reduce:animate-none
      "
    >
      <div className="h-6 w-2/3 bg-track" />
      <div className="h-3 w-full bg-track" />
      <div className="h-3 w-5/6 bg-track" />
    </div>
  );
}

export default function SectionProject() {
  // Usually already loaded in the background by the time the tab opens
  const [repos, setRepos] = useState<Repository[] | null>(peekProjects);
  const [error, setError] = useState(false);
  // Fade the cards in only when they replace the loading state
  const [arrived, setArrived] = useState(false);
  const { t } = useLanguage();
  const loading = repos === null && !error;

  useEffect(() => {
    if (repos) return;
    let cancelled = false;

    loadProjects()
      .then((data) => {
        if (cancelled) return;
        setRepos(data);
        setArrived(true);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [repos]);

  if (loading) {
    return (
      <Grid id="projects-section" title={t.sections.projects} busy>
        <p
          role="status"
          className="col-span-full font-mono text-[14px] font-semibold text-left"
        >
          {t.projects.loading}
          <BlockCursor />
        </p>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </Grid>
    );
  }

  if (error) {
    return (
      <Grid id="projects-section" title={t.sections.projects}>
        <div className="col-span-full flex flex-col gap-2 items-start text-left border-2 border-border p-4 bg-surface shadow-hard">
          <span className="font-bold">{t.projects.error}</span>
          <a
            href={personal_info.github}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {t.projects.seeOnGithub} <Icon name="external" />
            <span className="sr-only">{t.opensInNewTab}</span>
          </a>
        </div>
      </Grid>
    );
  }

  if (!repos) return null;

  return (
    <Grid
      id="projects-section"
      title={t.sections.projects}
      contentClassName={arrived ? "fade-in" : ""}
    >
      {repos.map((repo) => {
        const { text, tags: described } = extractTags(repo.description ?? "");
        const tags = mergeTags(project_tags[repo.name] ?? [], described);

        return (
          <Card
            key={repo.id}
            url={repo.html_url}
            repo={repo.name}
            homepage={repo.homepage}
            language={repo.language}
            title_string={displayName(repo.name)}
            description={text}
            tags={tags}
          />
        );
      })}
    </Grid>
  );
}

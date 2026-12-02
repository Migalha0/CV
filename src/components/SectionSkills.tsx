import type { ReactNode } from "react";
import {
  coding_languages,
  hobbies,
  human_languages,
  nationalities,
  technical_skills,
} from "../data/manual_data";
import Chip from "./Chip";
import Grid from "./Grid";
import Level from "./Level";
import Title from "./Title";
import { useLanguage } from "../i18n/LanguageContext";
import { tr, type Text } from "../i18n/language";

// Shared heading + body, so every block is spaced the same
function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <Title as="h3">{title}</Title>
      <div>{children}</div>
    </section>
  );
}

function ChipList({ items }: { items: Text[] }) {
  const { lang } = useLanguage();
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item, index) => {
        const label = tr(item, lang);
        // Keyed by position, so a language switch updates chips in place
        return <Chip key={index}>{label}</Chip>;
      })}
    </div>
  );
}

function LevelList({
  items,
}: {
  items: { name: Text; proficiency: number }[];
}) {
  const { lang } = useLanguage();
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item, index) => (
        <Level
          key={index}
          title={tr(item.name, lang)}
          currentLevel={item.proficiency}
          maxLevel={5}
        />
      ))}
    </div>
  );
}

// Everything the old sidebar held: levels on one side, chip groups on the other
export default function SectionSkills() {
  const { lang, t } = useLanguage();

  return (
    <Grid id="skills-section" title={t.sections.skills} layout="list">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7 p-5 text-left bg-surface border-2 border-border shadow-hard">
        <div className="flex flex-col gap-7">
          <Block title={t.skills.codingLanguages}>
            <div className="flex flex-col gap-4">
              {[
                {
                  label: t.skills.primary,
                  items: coding_languages.filter((l) => l.primary),
                },
                {
                  label: t.skills.alsoUsed,
                  items: coding_languages.filter((l) => !l.primary),
                },
              ].map((group, index) => (
                <div key={index} className="flex flex-col gap-2">
                  <h4 className="text-[14px] font-semibold text-text-2">
                    {group.label}
                  </h4>
                  <ChipList
                    items={group.items.map((language) => language.name)}
                  />
                </div>
              ))}
            </div>
          </Block>
          <Block title={t.skills.languages}>
            <LevelList items={human_languages} />
          </Block>
        </div>

        <div className="flex flex-col gap-7">
          <Block title={t.skills.technicalSkills}>
            <div className="flex flex-col gap-4">
              {technical_skills.map((category, index) => (
                <div key={index} className="flex flex-col gap-2">
                  <h4 className="text-[14px] font-semibold text-text-2">
                    {tr(category.category, lang)}
                  </h4>
                  <ChipList items={category.skills} />
                </div>
              ))}
            </div>
          </Block>
          <Block title={t.skills.nationalities}>
            <ChipList
              items={nationalities.map((nationality) => nationality.name)}
            />
          </Block>
          <Block title={t.skills.interests}>
            <ChipList items={hobbies.map((hobby) => hobby.name)} />
          </Block>
        </div>
      </div>
    </Grid>
  );
}

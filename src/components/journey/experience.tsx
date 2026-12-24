import { getTranslations } from "next-intl/server";

import { Stop } from "@/components/journey/stop";
import type { Profile } from "@/lib/content";

export async function Experience({ profile }: { profile: Profile }) {
  const t = await getTranslations("Journey");
  const stations: { id: string; organisation: string; role: string; period: string; summary?: string }[] = [
    ...profile.experience,
    ...profile.education,
  ];

  return (
    <section id="experience" tabIndex={-1} aria-labelledby="experience-title" className="outline-none">
      {stations.map((station, index) => (
        <Stop key={station.id} view={station.id} role="article" aria-labelledby={`${station.id}-title`}>
          {index === 0 ? (
            <h2 id="experience-title" className="type-title mb-12 wide:mb-14">
              {t("experience")}
            </h2>
          ) : null}
          <p className="text-[0.9375rem] text-muted-foreground tabular-nums">{station.period}</p>
          <h3 id={`${station.id}-title`} translate="no" className="type-name mt-2">
            {station.organisation}
          </h3>
          <p className="type-lead mt-2">{station.role}</p>
          {station.summary ? <p className="type-lead mt-5 text-muted-foreground">{station.summary}</p> : null}
        </Stop>
      ))}
    </section>
  );
}

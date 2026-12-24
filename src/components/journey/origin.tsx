import { getTranslations } from "next-intl/server";

import type { Profile } from "@/lib/content";

export async function Origin({ profile }: { profile: Profile }) {
  const t = await getTranslations("Journey");

  return (
    <section data-stop="origin" className="flex min-h-svh items-end pt-24 pb-8 wide:pb-14">
      <div className="site-container words wide:grid wide:grid-cols-[1fr_auto] wide:items-end wide:gap-x-12">
        <h1 className="wide:col-span-2">
          <span translate="no" className="block text-base font-semibold tracking-[0.04em] uppercase wide:text-lg">
            {profile.name}
          </span>
          <span className="type-display mt-3 block max-w-[13ch] wide:max-w-[24ch]">{profile.statement}</span>
        </h1>
        <div className="type-lead mt-6 max-w-[31rem]">
          <p className="font-medium">{profile.role}.</p>
          <p className="mt-1 text-muted-foreground">{profile.intro}</p>
          <p className="mt-1 text-muted-foreground">{profile.location}.</p>
        </div>
        <p className="mt-9 text-xs tracking-[0.08em] text-muted-foreground uppercase wide:mt-0">{t("hint")}</p>
      </div>
    </section>
  );
}

import type { Profile } from "@/lib/content";

export function About({ about }: { about: Profile["about"] }) {
  return (
    <section
      id="about"
      tabIndex={-1}
      data-stop="about"
      aria-labelledby="about-title"
      className="mt-[25svh] flex min-h-[calc(100svh-6rem)] flex-col pt-[44svh] pb-12 outline-none wide:mt-[45svh] wide:pt-[15svh]"
    >
      <div className="site-container">
        <div className="words max-w-[42rem] [--words-end:9%] wide:max-w-[min(42rem,52vw)]">
          <h2 id="about-title" className="type-title">
            {about.title}
          </h2>
          {about.paragraphs.map((paragraph, index) => (
            <p key={paragraph} className={`type-lead text-muted-foreground ${index === 0 ? "mt-7" : "mt-4"}`}>
              {paragraph}
            </p>
          ))}
          <p className="type-lead mt-10">{about.beliefsIntro}</p>
          <ul className="mt-2 text-2xl leading-snug font-semibold tracking-[-0.02em] wide:text-[1.75rem]">
            {about.beliefs.map((belief) => (
              <li key={belief}>{belief}</li>
            ))}
          </ul>
          <p className="type-lead mt-10 max-w-[34rem] text-muted-foreground">{about.closing}</p>
        </div>
      </div>
    </section>
  );
}

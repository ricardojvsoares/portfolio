export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <header className="max-w-3xl">
      <p translate="no" className="animate-rise font-mono text-xs text-phosphor sm:text-sm">
        {eyebrow}
      </p>
      <h1 className="font-display animate-rise mt-3 text-4xl leading-[1.05] font-semibold tracking-tight text-foreground sm:text-6xl">
        {title}
      </h1>
      {intro ? (
        <p className="animate-rise-delay mt-5 text-lg leading-relaxed text-foreground/90">
          {intro}
        </p>
      ) : null}
    </header>
  );
}

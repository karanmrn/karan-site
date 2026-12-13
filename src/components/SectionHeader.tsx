type SectionHeaderProps = {
  headingLevel?: "h1" | "h2";
  eyebrow?: string;
  title: string;
  description?: string;
};

export function SectionHeader({
  headingLevel: Heading = "h2",
  eyebrow,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? (
        <p className="font-mono mb-3 text-[10px] uppercase tracking-[0.22em] text-muted">
          § {eyebrow}
        </p>
      ) : null}
      <Heading className="font-display text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
        {title}
      </Heading>
      {description ? (
        <p className="mt-4 text-base leading-7 text-muted sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}

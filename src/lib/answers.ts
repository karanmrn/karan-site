export const facts = [
  [
    "pub|beer|london|pint|drink|founder|startup|prices|crawl",
    "Pubmaxxing",
    "/pub",
    "Karan founded Pubmaxxing in 2026. Friends can compare recorded prices, choose pubs, ask Pub Pal and share a route. The product uses Next.js, TypeScript, Supabase and PostgreSQL.",
  ],
  [
    "career|job|hire|work|team|experience|pets|tenacium|snowflake|data|business",
    "Experience",
    "/resume",
    "Karan is a Senior AI Data Engineer at Pets Choice. He built a Snowflake Iceberg platform covering 1,389 outlets and a Cortex Document AI pipeline for supplier agreements. He previously led a team of four at Tenacium DC, working with over 50 million events per day.",
  ],
  [
    "agent|mac|kstack|firstmate|fleet|ai tools|coding|open source|terminal",
    "Agent lab",
    "/os?app=lab",
    "Karan coordinates coding agents across several Macs with his fork of Firstmate. He wrote five kstack skills and built Fleet Deck to track token use and costs across seven sources.",
  ],
  [
    "evie|memory|voice|assistant",
    "Evie and other projects",
    "/projects",
    "Evie is Karan’s early macOS preview of a voice companion that keeps its memory on the Mac. This website has a separate local portfolio guide.",
  ],
  [
    "writing|article|read|ideas|think|theory|metric",
    "Writing",
    "/writing",
    "Karan writes about data platforms, incentives, shared business metrics and AI systems. His work connects reporting decisions to how people use data.",
  ],
  [
    "song|listen|music|spotify|after hours|f1|basket|hobb",
    "After Hours",
    "/after-hours",
    "Karan’s LondonMaxxing playlist is on Spotify. He also likes Formula 1 strategy and basketball. Try the F1 pit strategy game in After Hours.",
  ],
  [
    "contact|email|reach|twitter",
    "Contact and profile",
    "/about",
    "Karan’s public email is karan@pubmaxxing.com. He is @karansznx on X. Use Get in touch to choose a subject.",
  ],
  [
    "study|university|degree|education|chennai|delhi|cardiff",
    "Seasons",
    "/seasons",
    "Karan earned a BE in Computer Science from Anna University in Chennai and an MSc in Data Science and Analytics from Cardiff University. He has worked in Delhi, Chennai and the UK.",
  ],
  [
    "github|repo|code|projects",
    "Project archive",
    "/projects",
    "Karan’s featured projects are Pubmaxxing, Evie and kstack. The site separates his own repositories from his contributions to other projects.",
  ],
  [
    "karan|about|who|name|story|build",
    "Meet Karan",
    "/about",
    "Karan Manoharan is a Senior AI Engineer in London and the founder of Pubmaxxing. He builds tools for coding agents and data platforms.",
  ],
] as const;
export function answer(q: string) {
  const row = facts.find(([re]) =>
    new RegExp("(?:^|\\b)(" + re + ")", "i").test(q),
  );
  return {
    name: row?.[1] || "Explore projects",
    href: row?.[2] || "/projects",
    text:
      row?.[3] ||
      "I don’t have that detail. Ask about Karan’s career, projects, studies or music.",
  };
}

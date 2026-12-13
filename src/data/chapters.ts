export const chapters = [
  {
    name: "Chennai",
    year: "2014 – 2018",
    subtitle: "The beginning",
    tint: "#fc754f",
    ink: "#34194a",
    location: 0,
    track: 4,
    story:
      "I studied computer science at Anna University in Chennai. Years later, I returned to the city to work on a different question. What makes someone come back to a product?",
    link: "/resume",
    action: "Read my story",
    alternate:
      "Imagine I stayed in Chennai. I’d turn the city’s neighbourhoods into a discovery map and test it with people who live there.",
  },
  {
    name: "Delhi",
    year: "2018 – 2020",
    subtitle: "Discovering data",
    tint: "#ffce65",
    ink: "#512327",
    location: 2,
    track: 2,
    story:
      "At Orkash Services, daily reports depended on over 100 GB of data. I designed the tables behind those reports. The time it took to produce them fell by 60%.",
    link: "/resume#floor-1",
    action: "Read about Orkash",
    alternate:
      "Imagine I became a full-time data scientist. I’d follow one problem all the way from a raw event to a prediction.",
  },
  {
    name: "Everest",
    year: "2020 – 2022",
    subtitle: "Back in Chennai",
    tint: "#e6a3c5",
    ink: "#4e153e",
    location: 2,
    track: 7,
    story:
      "At Everest, I worked with product and marketing on A/B tests. We agreed on what counted as a conversion and cut the time it took to analyse an experiment from weeks to days.",
    link: "/resume#floor-2",
    action: "Read about Everest",
    alternate:
      "Imagine I took those experiments offline. I’d run a café with two menus and see which one brought people back.",
  },
  {
    name: "Cardiff",
    year: "2022 – 2023",
    subtitle: "Starting again",
    tint: "#89dcca",
    ink: "#003d46",
    location: 3,
    track: 6,
    story:
      "After working on product data in Chennai, I moved to Wales for my MSc. At Cardiff University I studied data science and analytics and represented other students.",
    link: "/projects#university-projects",
    action: "See the early work",
    alternate:
      "Imagine I stayed in research. My next study would ask when people trust a model more than the evidence behind it.",
  },
  {
    name: "London",
    year: "2023 – 2024",
    subtitle: "Engineering at scale",
    tint: "#81adff",
    ink: "#151962",
    location: 0,
    track: 3,
    story:
      "At Tenacium DC in London, I led four people building pipelines for more than 50 million events a day. Three production models depended on what came out the other end.",
    link: "/resume#floor-3",
    action: "Read about Tenacium",
    alternate:
      "Imagine I worked on race telemetry. I’d put those streaming pipelines to work on tyre temperatures and pit windows.",
  },
  {
    name: "Machine hours",
    year: "2024 – present",
    subtitle: "The AI obsession",
    tint: "#c29eff",
    ink: "#29104d",
    location: 2,
    track: 1,
    story:
      "At Pets Choice, I work on AI systems that help teams ask questions about margins and rebates. At home I run coding agents across several Macs and build the tools that keep them organised.",
    link: "/resume#floor-4",
    action: "Read about Pets Choice",
    alternate:
      "Imagine I never picked up an AI tool. I’d still be trying to make two teams agree on how to measure the same thing.",
  },
  {
    name: "PubMaxx",
    year: "2026 – present",
    subtitle: "A night in London",
    tint: "#ffb33e",
    ink: "#42192f",
    location: 1,
    track: 0,
    story:
      "Where can four friends go for a drink without guessing the bill? I built PubMaxx around that question. Now you can compare prices, ask Pub Pal and share a route.",
    link: "/pub",
    action: "Step into the pub",
    alternate:
      "Imagine I ran the PubMaxx Arms. Every price would have a date, every table would have a map, and the jukebox would play LondonMaxxing.",
  },
  {
    name: "Side B",
    year: "Open edition",
    subtitle: "Whatever comes next",
    tint: "#e3ebef",
    ink: "#172328",
    location: 4,
    track: 8,
    story:
      "This side is still blank. Bring an idea to the lab, see how I’d break it down and leave with a little working prototype.",
    link: "/os?app=lab",
    action: "Build something",
    alternate:
      "A possible next chapter. A small London studio where visitors leave with something they made.",
  },
] as const;
export const stops = [
  "Tower Bridge",
  "PubMaxx Arms",
  "The Shard",
  "London Eye",
  "Big Ben",
];
export const routes = [
  {
    name: "Meet Karan",
    path: "/seasons",
    scene: 0,
    words: "Eight chapters, from Chennai to London.",
  },
  {
    name: "Hire Karan",
    path: "/resume",
    scene: 2,
    words: "Read the results, roles and case studies.",
  },
  {
    name: "Build together",
    path: "/os?app=lab",
    scene: 2,
    words: "Take an idea into the agent lab.",
  },
  {
    name: "Find a pint",
    path: "/pub",
    scene: 1,
    words: "Try the four-friend budget challenge.",
  },
  {
    name: "Go off duty",
    path: "/after-hours",
    scene: 3,
    words: "Records, games and the midnight room.",
  },
];

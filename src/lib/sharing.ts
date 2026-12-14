import type { Metadata } from "next";
import { site } from "./site";

export const pages = {
  home: ["Karan Manoharan", site.description, 0],
  seasons: [
    "Seasons",
    "My years in Chennai, Delhi, Cardiff and London, told through eight records.",
    3,
  ],
  os: [
    "Karan OS",
    "Take a seat at my London desk. Explore my repositories, local models and coding tools.",
    2,
  ],
  pub: [
    "Pubmaxxing",
    "Check the cost of a round in London and plan a pub crawl with friends.",
    1,
  ],
  "after-hours": [
    "After Hours",
    "My record collection, LondonMaxxing and a wet race on the F1 pit wall.",
    4,
  ],
  projects: [
    "Projects",
    "Pubmaxxing, Evie, kstack and my open-source work.",
    3,
  ],
  x: ["X", "Posts, favourite replies and off-duty moments from @karansznx.", 4],
  resume: [
    "Experience",
    "From building data pipelines in Delhi to engineering AI systems at Pets Choice and founding Pubmaxxing.",
    2,
  ],
  about: [
    "About me",
    "How I got from Chennai to London and what I’m building here.",
    0,
  ],
  writing: [
    "Writing",
    "Notes on data engineering, AI systems and how teams agree on the numbers.",
    4,
  ],
  certifications: [
    "Certifications",
    "My qualifications in cloud computing, data engineering and analytics.",
    2,
  ],
} as const;
export type PageKey = keyof typeof pages;
export function sharing(
  key: PageKey,
  entry?: { slug: string; title: string; summary: string },
): Metadata {
  const path =
    key === "home" ? "/" : "/" + key + (entry ? "/" + entry.slug : "");
  const title = entry?.title ?? pages[key][0];
  const description = entry?.summary ?? pages[key][1];
  const headline =
    key === "home"
      ? site.name + " | Senior AI Engineer and founder of Pubmaxxing"
      : title + " | " + site.name;
  const image = "/og/" + (key === "home" ? "home" : path.slice(1));
  return {
    title: key === "home" ? { absolute: headline } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      url: path,
      siteName: site.name,
      type: key === "writing" && entry ? "article" : "website",
      title: headline,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: headline }],
    },
    twitter: {
      card: "summary_large_image",
      creator: "@karansznx",
      title: headline,
      description,
      images: [image],
    },
  };
}

import { ImageResponse } from "next/og";
import sharp from "sharp";
import { pages, type PageKey } from "@/lib/sharing";
import { projects } from "@/data/projects";
import { getWritingPosts } from "@/lib/writing";
import { site } from "@/lib/site";

export const dynamicParams = false;
export const dynamic = "force-static";
export async function generateStaticParams() {
  return [
    ...Object.keys(pages).map((key) => ({ route: [key] })),
    ...projects.map((p) => ({ route: ["projects", p.slug] })),
    ...(await getWritingPosts()).map((p) => ({ route: ["writing", p.slug] })),
  ];
}
export async function GET(
  _: Request,
  context: { params: Promise<{ route: string[] }> },
) {
  const {
    route: [key, slug],
  } = await context.params;
  if (!Object.hasOwn(pages, key)) return new Response(null, { status: 404 });
  const [section, , scene] = pages[key as PageKey];
  const entry = slug
    ? (key === "writing" ? await getWritingPosts() : projects).find(
        (p) => p.slug === slug,
      )
    : null;
  if (slug && !entry) return new Response(null, { status: 404 });
  const title = entry?.title ?? section;
  const art = await sharp(
    process.cwd() + "/public/images/london-" + scene + ".webp",
  )
    .resize(1200, 630)
    .jpeg({ quality: 88 })
    .toBuffer();
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: 1200,
        height: 630,
        backgroundColor: "#070f21",
        backgroundImage:
          "url(data:image/jpeg;base64," + art.toString("base64") + ")",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          padding: "52px 62px",
          justifyContent: "flex-end",
          backgroundImage:
            "linear-gradient(180deg, rgba(6,11,24,0.05), rgba(6,11,24,0.95))",
          color: "#fff8ec",
        }}
      >
        <div style={{ fontSize: 25, letterSpacing: 5, color: "#ffca85" }}>
          {key === "home"
            ? "LONDON  /  KARANSZN.COM"
            : (site.name + (slug ? "  /  " + section : "")).toUpperCase()}
        </div>
        <div
          style={{
            fontSize: title.length > 40 ? 60 : title.length > 24 ? 72 : 96,
            marginTop: 14,
            fontWeight: 700,
            lineHeight: 1.04,
            letterSpacing: -3,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 28, marginTop: 24 }}>
          {key === "home"
            ? "Senior AI Engineer  /  Founder of Pubmaxxing"
            : "karanszn.com/" + key}
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}

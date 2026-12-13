import Link from "next/link";
import { Showcase } from "@/components/Showcase";
import { Archive } from "@/components/Archive";
import { Arrow } from "@/components/Contact";
import { UniversityProjectGrid } from "@/components/UniversityProjectGrid";
import { universityProjects } from "@/data/profile";

export const metadata = {
  title: "Projects",
  description: "PubMaxx, Evie, kstack and my public GitHub repositories.",
};
export default function ProjectsPage() {
  return (
    <main className="frame inner" id="main-content">
      <h1>Projects</h1>
      <Showcase />
      <Archive />
      <section className="work">
        <div className="section-row">
          <h2>London experiments</h2>
        </div>
        <p className="mt-5 text-muted">
          I’m also exploring how rent varies across London. My rental prototype
          scores rent pressure on a 500 metre grid. It’s part of a wider project
          I call London Nervous System.
        </p>
      </section>
      <section className="work">
        <div className="section-row">
          <h2>Data platforms</h2>
          <Link href="/resume">
            Case studies <Arrow />
          </Link>
        </div>
        <p className="mt-5 text-muted">
          My work with Snowflake, Databricks and streaming data at Pets Choice
          and Tenacium DC.
        </p>
      </section>
      <section id="university-projects" className="work">
        <div className="section-row">
          <h2>Early experiments</h2>
          <Link href="/resume">
            Experience <Arrow />
          </Link>
        </div>
        <UniversityProjectGrid projects={universityProjects} />
      </section>
    </main>
  );
}

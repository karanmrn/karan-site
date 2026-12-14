import { universityProjects } from "@/data/profile";
import { sharing } from "@/lib/sharing";
import { Showcase } from "@/components/Showcase";
import { Source } from "@/components/Source";
export const metadata = sharing("projects");
export default function ProjectsPage() {
  return (
    <main className="frame inner selected-work" id="main-content">
      <h1>Projects</h1>
      <Showcase />
      <section id="open-source">
        <Source />
      </section>
      <section id="contributions">
        <Source merged />
      </section>
      <section id="university-projects" className="source-list">
        <h2>Early projects</h2>
        {universityProjects.map(
          (p) =>
            p.href && (
              <a key={p.href} href={p.href} target="_blank" rel="noreferrer">
                <span aria-hidden="true">↗</span>
                <span>
                  <b>{p.title}</b>
                  <span>
                    {[p.dates, ...p.skills.slice(0, 3)]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
              </a>
            ),
        )}
      </section>
    </main>
  );
}

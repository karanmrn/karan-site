import { Showcase } from "@/components/Showcase";
import { Source } from "@/components/Source";
export const metadata = {
  title: "Projects",
  description: "Pubmaxxing, Evie and my open-source work.",
};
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
    </main>
  );
}

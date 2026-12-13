import Link from "next/link";
import { site } from "@/lib/site";
import { Arrow, Contact } from "@/components/Contact";

export const metadata = { title: "About", description: site.description };
export default function AboutPage() {
  return (
    <main id="main-content" className="frame inner reading">
      <h1>About me</h1>
      <p className="lead">
        I’m Karan, a Senior AI Engineer in London. I started PubMaxx to help
        friends agree on a pub and see what a pint costs before they get there.
      </p>
      <p>
        I used to spend my days figuring out how to get sales, finance and
        operations teams to agree on the same numbers. Now I’m interested in
        what happens when you put an AI agent in front of that data. Can it
        explain where an answer came from?
      </p>
      <section className="role">
        <h2>On my desk</h2>
        <p>
          I run coding agents across several Macs. Each one reads the same three
          short guides about how I work, how I write and what I mean when I say
          things like “ship it”. I wrote them after looking through the
          instructions I kept repeating.
        </p>
        <p>
          I use my fork of Firstmate to coordinate that work. I collect reusable
          agent skills in kstack and keep my terminal setup on GitHub.
        </p>
        <a href={site.github + "/firstmate"}>
          My Firstmate fork <Arrow />
        </a>
        <a href={site.github + "/kstack"}>
          kstack <Arrow />
        </a>
        <a href={site.github + "/karan-herdr-shortcut-setup"}>
          My terminal setup <Arrow />
        </a>
        <a href={site.github + "/mac-studio-setup"}>
          Mac Studio setup <Arrow />
        </a>
      </section>
      <section className="role">
        <h2>At Cardiff</h2>
        <p>
          I studied Data Science and Analytics at Cardiff University, where I
          completed my MSc and served as a student academic representative.
        </p>
        <Link href="/projects#university-projects">
          Early projects <Arrow />
        </Link>
        <Link href="/resume">
          Work experience <Arrow />
        </Link>
      </section>
      <section className="role">
        <h2>Off the clock</h2>
        <p>
          Ask me about Formula 1 race strategy, spacing on a basketball court or
          where to get a pint in London.
        </p>
        <Contact className="primary-link">
          Get in touch <Arrow />
        </Contact>
      </section>
    </main>
  );
}

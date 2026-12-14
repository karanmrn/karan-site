import { sharing } from "@/lib/sharing";
import Link from "next/link";
import { site } from "@/lib/site";
import { Contact, Arrow } from "@/components/Contact";
import { projects } from "@/data/projects";
import { companySystems } from "@/data/work";
import styles from "./career.module.css";

export const metadata = sharing("resume");

export default function Experience() {
  return (
    <main
      id="main-content"
      className={`frame inner career-list ${styles.career}`}
    >
      <h1>Experience</h1>
      <p className={styles.intro}>
        I build AI tools for the sales and finance teams at Pets Choice. I also
        run{" "}
        <a
          href="https://pubmaxxing.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          Pubmaxxing
        </a>
        .{" "}
        <a className="cv-copy" href="/Karan-Manoharan-CV.pdf" download>
          Download CV (PDF)
        </a>
      </p>
      <div className="options">
        <Contact className="primary-link">
          Get in touch <Arrow />
        </Contact>
        <a className="outline-link" href={site.linkedin}>
          LinkedIn <Arrow />
        </a>
        <Link className="outline-link" href="/certifications">
          Certifications
        </Link>
      </div>

      <section>
        <h2>Work</h2>
        <nav aria-label="Employers" className="floors">
          <small>Jump to a role</small>
          {companySystems.map((job, i) => (
            <a key={job.company} href={"#floor-" + (4 - i)}>
              <b>0{4 - i}</b>
              {job.company}
            </a>
          ))}
        </nav>
        {companySystems.map((job, i) => (
          <article
            id={"floor-" + (4 - i)}
            className={styles.entry}
            key={job.company}
          >
            <div className={styles.meta}>
              <span>{job.dates}</span>
              <span>{job.location}</span>
            </div>
            <div>
              <h3>{job.company}</h3>
              <p className={styles.title}>{job.role}</p>
              <p>{job.summary}</p>
              <details>
                <summary>How I built it</summary>
                <p>{job.architecture}</p>
                {job.impact.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {projects
                  .filter((item) => item.focus.startsWith(job.company + " /"))
                  .map((item) => (
                    <Link key={item.slug} href={"/projects/" + item.slug}>
                      {item.title} <Arrow />
                    </Link>
                  ))}
              </details>
            </div>
          </article>
        ))}
      </section>

      <section>
        <h2>Independent work</h2>
        <article className={styles.entry}>
          <div className={styles.meta}>
            <span>2026 to present</span>
            <span>United Kingdom</span>
          </div>
          <div>
            <h3>Pubmaxxing</h3>
            <p className={styles.title}>Founder and Engineer</p>
            <p>
              I built a mobile site for comparing pint prices, finding events
              and planning pub crawls. Pub Pal remembers the drinks and pubs you
              like.
            </p>
            <p>
              I use Next.js, TypeScript and Supabase. The data pipeline tracks
              where each price came from, so a pub listing and a recorded price
              stay separate.
            </p>
            <a
              href="https://pubmaxxing.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore Pubmaxxing <Arrow />
            </a>
          </div>
        </article>
        <article className={styles.entry}>
          <div className={styles.meta}>
            <span>Open source</span>
            <span>Developer tools</span>
          </div>
          <div>
            <h3>Tools for coding agents</h3>
            <p>
              I wrote five skills for kstack, including tools for comparing
              agents’ answers and cleaning up old Git worktrees. I built Fleet
              Deck to track token use and costs across seven sources.
            </p>
            <a href={site.github + "/fleet-deck"}>
              Fleet Deck <Arrow />
            </a>
            <a href={site.github + "/kstack"}>
              kstack <Arrow />
            </a>
          </div>
        </article>
      </section>

      <section>
        <h2>Education</h2>
        <article className={styles.entry}>
          <div className={styles.meta}>
            <span>Sep 2022 to Sep 2023</span>
            <span>Cardiff, Wales</span>
          </div>
          <div>
            <h3>Cardiff University</h3>
            <p>MSc Data Science and Analytics</p>
            <Link href="/projects#university-projects">
              Early projects <Arrow />
            </Link>
          </div>
        </article>
        <article className={styles.entry}>
          <div className={styles.meta}>
            <span>Jul 2014 to Jul 2018</span>
            <span>Chennai, India</span>
          </div>
          <div>
            <h3>Anna University</h3>
            <p>BE Computer Science</p>
          </div>
        </article>
      </section>
    </main>
  );
}

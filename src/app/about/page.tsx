import { sharing } from "@/lib/sharing";
import Link from "next/link";
import { site } from "@/lib/site";
import { Arrow, Contact } from "@/components/Contact";

export const metadata = sharing("about");
export default function AboutPage() {
  return (
    <main id="main-content" className="frame inner reading">
      <h1>About me</h1>
      <p className="lead">
        I’m Karan. I worked with data in Chennai and Delhi, moved to Cardiff for
        my master’s and now live in London.
      </p>
      <p>
        At Pets Choice, I make sure sales and finance get the same answer when
        they ask about margins. I build the models and tests behind those
        numbers.
      </p>
      <section className="role">
        <h2>On my desk</h2>
        <p>
          I built{" "}
          <a
            href="https://pubmaxxing.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Pubmaxxing
          </a>{" "}
          for the point in a group chat when everyone wants a pint and nobody’s
          picked a pub.
        </p>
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
        <h2>Outside work</h2>
        <p>
          I love Formula 1. I met Lewis Hamilton in 2023 and{" "}
          <a href="https://x.com/karansznx/status/1716540745442558021">
            announced it in all caps
          </a>
          .
        </p>
        <p>
          I’m also a big fan of Sam Altman, Elon Musk and Jensen Huang. You’ll
          find their names on the prints in <Link href="/os">my studio</Link>.
        </p>
      </section>
      <section className="role">
        <h2>Education</h2>
        <p>
          I studied Computer Science at Anna University in Chennai. I later
          completed an MSc in Data Science and Analytics at Cardiff University
          and served as a student academic representative.
        </p>
        <Link href="/projects">
          Projects <Arrow />
        </Link>
        <Link href="/resume">
          Work experience <Arrow />
        </Link>
      </section>
      <section className="role">
        <h2>Get in touch</h2>
        <p>
          Ask me about Formula 1 race strategy, spacing on a basketball court or
          where to get a pint in London.
        </p>
        <Link href="/after-hours">
          After Hours <Arrow />
        </Link>
        <Contact className="primary-link">
          Get in touch <Arrow />
        </Contact>
      </section>
    </main>
  );
}

import { Voyage } from "@/components/world/Voyage";
import { Passage as Link } from "@/components/world/Passage";
import { site } from "@/lib/site";
import { LocalTime } from "@/components/LocalTime";

import { Arrow, Contact } from "@/components/Contact";
import { Showcase } from "@/components/Showcase";

export default function Home() {
  return (
    <main id="main-content" className="frame landing">
      <Voyage>
        <section data-scene="0" className="intro">
          <div className="identity">
            <LocalTime />
            <h1>
              Karan
              <br />
              <em>
                Manoharan<span>.</span>
              </em>
            </h1>
            <p>
              Senior AI Engineer and founder of{" "}
              <a href="https://pubmaxxing.com">PubMaxx</a>.
            </p>
            <p>
              I make tools for coding agents. I also built an app to settle
              where we’re going for a pint.
            </p>
            <div className="hero-links">
              <Link className="primary-link" href="/seasons">
                <svg width="15" height="16" viewBox="0 0 16 16">
                  <path d="M3 2L14 8 3 14Z" fill="currentColor" />
                </svg>
                Play the seasons
              </Link>
              <a className="quick-work" href="#projects">
                Explore projects <Arrow down />
              </a>
              <a href={site.github} aria-label="GitHub">
                <svg viewBox="0 0 24 24">
                  <path d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.25.8-.56v-2.2c-3.25.7-3.94-1.38-3.94-1.38-.53-1.35-1.3-1.7-1.3-1.7-1.06-.73.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.05 1.8 2.74 1.28 3.41.98.11-.76.41-1.28.74-1.58-2.6-.3-5.33-1.3-5.33-5.79 0-1.28.46-2.32 1.21-3.14-.12-.3-.52-1.49.11-3.1 0 0 .99-.32 3.22 1.2a11 11 0 0 1 5.86 0c2.23-1.52 3.21-1.2 3.21-1.2.64 1.61.24 2.8.12 3.1.75.82 1.2 1.86 1.2 3.14 0 4.5-2.74 5.49-5.35 5.78.42.37.8 1.08.8 2.18v3.22c0 .31.21.66.81.55A11.7 11.7 0 0 0 12 .6" />
                </svg>
              </a>
              <a href={site.linkedin} aria-label="LinkedIn">
                <svg viewBox="0 0 24 24">
                  <path
                    fillRule="evenodd"
                    d="M3 1h18q2 0 2 2v18q0 2-2 2H3q-2 0-2-2V3q0-2 2-2M4 9v11h3.4V9zM4 5.7a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0M10 9v11h3.3v-6q0-2.2 2-2.2t1.8 2.2v6h3.3v-6.9c0-5.4-5.1-5.2-7.1-2.6V9z"
                  />
                </svg>
              </a>
              <a href={site.x} aria-label="X">
                <svg viewBox="0 0 24 24">
                  <path
                    fillRule="evenodd"
                    d="M1 2h6.6l5.8 7.7L20 2h2.6l-8 9.2L23 22h-6.7l-6.1-8.1L3.1 22H.5l8.5-9.6zm3.6 1.8L17.2 20h2.3L6.8 3.8z"
                  />
                </svg>
              </a>
            </div>
          </div>
        </section>
      </Voyage>
      <section id="projects" className="work">
        <div className="section-row">
          <h2>Selected projects</h2>
          <Link href="/projects">
            All projects <Arrow />
          </Link>
        </div>
        <Showcase />
      </section>
      <section className="pathways">
        <h2>Elsewhere</h2>
        <Link href="/seasons">
          Seasons <Arrow />
        </Link>
        <Link href="#to-x">
          On X <Arrow />
        </Link>
        <Link href="/resume">
          <span>Experience</span> <Arrow />
        </Link>
        <Link href="/writing">
          <span>Writing</span> <Arrow />
        </Link>
        <Link href="/about">
          <span>About me</span> <Arrow />
        </Link>
      </section>
      <section className="closing">
        <h2>What are you building?</h2>
        <Contact className="primary-link">
          Get in touch <Arrow />
        </Contact>
      </section>
    </main>
  );
}

import { Voyage } from "@/components/world/Voyage";
import { Passage as Link } from "@/components/world/Passage";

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
              <a className="fly" href="#to-pub">
                Fly through London <Arrow down />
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

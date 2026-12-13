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
              <strong>Karan</strong>{" "}
              <em>
                Manoharan<span>.</span>
              </em>
            </h1>
            <p>
              Senior AI Engineer and founder of{" "}
              <a href="https://pubmaxxing.com">PubMaxx</a>.
            </p>
            <p>I’m mapping what a pint costs across London.</p>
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
          <h2>My projects</h2>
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
        <Link href="/x">
          X <Arrow />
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
        <h2>Say hello</h2>
        <Contact className="primary-link">
          Get in touch <Arrow />
        </Contact>
      </section>
    </main>
  );
}

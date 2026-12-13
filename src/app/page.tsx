import { Voyage } from "@/components/world/Voyage";

import { LocalTime } from "@/components/LocalTime";

import { Arrow, Contact } from "@/components/Contact";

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
              <a
                href="https://pubmaxxing.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Pubmaxxing
              </a>
              .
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
      <section className="closing">
        <h2>Say hello</h2>
        <Contact className="primary-link">
          Get in touch <Arrow />
        </Contact>
      </section>
    </main>
  );
}

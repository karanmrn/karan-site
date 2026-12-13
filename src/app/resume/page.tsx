import Link from "next/link";
import { site } from "@/lib/site";
import { Contact, Arrow } from "@/components/Contact";
import { projects } from "@/data/projects";
import { companySystems } from "@/data/work";
export const metadata = { title: "Experience", description: site.description };
const summaries: Record<string, string> = {
  "Pets Choice":
    "I built a Snowflake lakehouse and a shared set of business metrics. Finance and sales teams could ask questions about the numbers in plain English.",
  "Tenacium DC":
    "I worked on streaming data pipelines with Kafka, Spark and Databricks to supply reporting and machine learning systems.",
  Everest:
    "I moved data pipelines to Databricks and tuned Spark jobs that combined product and customer data.",
  "Orkash Services":
    "I used SQL and Airflow to build reporting tables and schedule daily updates.",
};
export default function Experience() {
  return (
    <main id="main-content" className="frame inner reading">
      <h1>Experience</h1>
      <p className="lead">
        I’m Karan Manoharan, a Senior AI Engineer and founder of{" "}
        <a href="https://pubmaxxing.com">PubMaxx</a>. Before building tools for
        coding agents, I worked on the data platforms behind reporting and
        machine learning.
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
      {companySystems.map((company) => (
        <section className="role" key={company.company}>
          <h2>{company.company}</h2>
          <p>{summaries[company.company] ?? company.summary}</p>
          {projects
            .filter((item) => item.focus.startsWith(company.company))
            .map((item) => (
              <Link key={item.slug} href={"/projects/" + item.slug}>
                {item.title} <Arrow />
              </Link>
            ))}
        </section>
      ))}
    </main>
  );
}

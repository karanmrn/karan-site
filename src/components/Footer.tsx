import { site } from "@/lib/site";
export function Footer() {
  return (
    <footer className="frame base">
      <span>© Karan Manoharan</span>
      <a href={"mailto:" + site.email}>{site.email}</a>
      <a href={site.x} aria-label="Karan on X">
        X
      </a>
      <a href={site.linkedin}>LinkedIn</a>
      <a href={site.github}>GitHub</a>
    </footer>
  );
}

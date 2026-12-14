// Generate only from the public career data. Never publish the original profile export.
import { chromium } from "playwright-core";
import { companySystems } from "../src/data/work.ts";
import { site } from "../src/lib/site.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.setContent(`<!DOCTYPE html><html lang="en-GB"><title>${site.name} | CV</title>
 <style>
 @page { size:A4; margin:16mm 17mm }
 *{box-sizing:border-box}body{font:10.8pt/1.38 Arial;color:#122437;margin:0}
 header,section{display:flex;align-items:baseline;justify-content:space-between;gap:20px}
 h1{font:32pt Georgia;margin:0;letter-spacing:-1pt}h2{color:#126456;letter-spacing:1.5pt;text-transform:uppercase;font-size:9pt;margin:20pt 0 6pt;border-bottom:1px solid #95b4b3;padding-bottom:4pt}
 h3{font-size:11.5pt;margin:7pt 0 0}span{font-size:9pt;color:#425669;white-space:nowrap}p{margin:3pt 0 5pt}a{color:#126456;text-decoration:none}nav{font-size:10pt;margin-top:8pt}
 </style>
 <header><h1>${site.name}</h1><span>${site.location}</span></header>
 <p>Senior AI Engineer · Founder of Pubmaxxing</p>
 <nav><a href="mailto:${site.email}">${site.email}</a>　 /　<a href="${site.url}">karanszn.com</a>　 /　<a href="${site.github}">github.com/karanmrn</a>　 /　<a href="${site.linkedin}">LinkedIn</a></nav>
 <h2>Experience</h2>
 ${companySystems
   .map(
     (
       job,
       i,
     ) => `<section><h3>${job.company} · ${job.role}</h3><span>${job.dates}</span></section>
 <p>${job.summary} ${i === 0 ? job.impact[1] : ""}</p>`,
   )
   .join("")}
 <h2>Independent work</h2>
 <section><h3><a href="https://pubmaxxing.com">Pubmaxxing</a> · Founder and Engineer</h3><span>2026 to present</span></section>
 <p>I built a map for comparing pint prices and planning pub crawls. The data pipeline keeps a record of the source of each price.</p>
 <h3><a href="${site.github}/kstack">kstack</a> and <a href="${site.github}/fleet-deck">Fleet Deck</a></h3>
 <p>I wrote five skills for coding agents and built a dashboard for tracking token usage and costs across seven sources.</p>
 <h2>Education</h2>
 <section><p>Cardiff University · MSc Data Science and Analytics</p><span>2022 to 2023</span></section>
 <section><p>Anna University · BE Computer Science</p><span>2014 to 2018</span></section>
 </html>`);
  await page.pdf({
    path: "public/Karan-Manoharan-CV.pdf",
    preferCSSPageSize: true,
    tagged: true,
  });
} finally {
  await browser.close();
}

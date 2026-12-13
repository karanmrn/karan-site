import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Instrument_Serif } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { site } from "@/lib/site";
import "./globals.css";
import "./portfolio.css";
import "./night.css";
import "./world.css";
import "./voyage.css";
import "./walk.css";
import "./personal.css";
import "./theme.css";
import { Universe } from "@/components/world/World";
import { ReturnToRiver } from "@/components/world/Passage";
import { River } from "@/components/River";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} - Senior AI Engineer and founder of Pubmaxxing`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    title: `${site.name} - Senior AI Engineer and founder of Pubmaxxing`,
    description: site.description,
    url: site.url,
    siteName: site.name,
    type: "website",
    images: [
      {
        url: "/og",
        width: 1200,
        height: 630,
        alt: "Karan Manoharan | Senior AI Engineer and founder of Pubmaxxing",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} - Senior AI Engineer and founder of Pubmaxxing`,
    description: site.description,
    images: ["/og"],
  },
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-GB"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${GeistSans.variable} ${GeistMono.variable} ${instrumentSerif.variable}`}
    >
      <head>
        {/* Resolve the palette before the first paint, including on cold loads. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(()=>{
          let m;
          try { m=localStorage.getItem("szn:theme") } catch {}
          const d=document.documentElement.dataset;
          d.mode=m==="light"||m==="dark"?m:"system";
          d.theme=d.mode==="system"?(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):d.mode;
        })()`,
          }}
        />
      </head>
      <body>
        <Universe>
          <River />
          <div id="portfolio">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-panel focus:px-4 focus:py-2 focus:text-foreground focus:outline focus:outline-2 focus:outline-accent"
            >
              Skip to main content
            </a>
            <Navbar />
            <ReturnToRiver />
            {children}
            <Footer />
          </div>
        </Universe>
      </body>
    </html>
  );
}

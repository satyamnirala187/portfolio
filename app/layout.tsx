import type { Metadata, Viewport } from "next";
import { Fraunces, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import { SmoothScroll } from "./smooth-scroll";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-fraunces",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-plex-mono",
});

const title = "Satyam Nirala — Product-minded builder";
const description = "I design and build websites, AI agents and business tools. Case files: DataPilot, SoundLikeMe and RouteWise.";

// The site's one address. It is also written in robots.txt and sitemap.xml.
export const metadata: Metadata = {
  metadataBase: new URL("https://satyamnirala.tech"),
  alternates: { canonical: "/" },
  title,
  description,
  openGraph: { title, description, url: "/", siteName: "Satyam Nirala", type: "website", locale: "en" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#FFF6E8" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning // page.tsx sets data-opening before hydration
      className={`${fraunces.variable} ${instrumentSans.variable} ${plexMono.variable} antialiased`}
    >
      <body className="paper bg-cream font-sans text-brown">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}

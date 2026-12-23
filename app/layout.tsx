import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Shell from "./components/console/Shell";
import Starfield from "./components/console/Starfield";
import { projects } from "./data/projects";
import { siteUrl } from "./site";

const geist = localFont({ src: "./fonts/geist-latin.woff2", weight: "100 900", variable: "--font-geist" });
const geistMono = localFont({ src: "./fonts/geist-mono-latin.woff2", weight: "100 900", variable: "--font-geist-mono" });
const projectSummaries = projects.map(({ slug, heading, subheading }) => ({ slug, heading, subheading }));

const themeScript = `
  (() => {
    let theme;
    try { theme = localStorage.getItem("portfolio-theme"); } catch {}
    document.documentElement.classList.toggle("dark", theme !== "light");
  })();
`;

const description = "Satwik Sai Prakash Sahoo’s portfolio of software projects, open-source contributions, and research.";
const avatar = "/images/satwiksps-dp.png";
const touchIcon = "/images/satwiksps-touch-icon.png";
const socialCard = {
  url: "/images/satwiksps-social-card.png",
  width: 1200,
  height: 630,
  alt: "Satwik Sai Prakash Sahoo, Software Engineer. AI/ML, DevOps, and Open Source. satwiksps.site.",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },
  title: "satwiksps",
  description,

  icons: {
    icon: [{ url: avatar, type: "image/png", sizes: "128x128" }],
    apple: [{ url: touchIcon, sizes: "180x180" }],
  },
  openGraph: {
    title: "Satwik Sai Prakash Sahoo",
    description,
    url: "/",
    siteName: "Satwik Sai Prakash Sahoo",
    images: [socialCard],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Satwik Sai Prakash Sahoo",
    description,
    images: [socialCard],
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#1b1c1e",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`dark ${geist.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <Starfield />
        <Shell projects={projectSummaries}>{children}</Shell>
      </body>
    </html>
  );
}

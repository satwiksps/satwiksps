import { Suspense, type ReactNode } from "react";
import HeroHeading from "./components/HeroHeading";
import InfoBox from "./components/InfoBox";
import ExperienceSection from "./components/ExperienceSection";
import StackBox from "./components/StackBox";
import ProjectsSection from "./components/ProjectsSection";
import EducationSection from "./components/EducationSection";
import BlogsSection from "./components/BlogsSection";
import PublicationsSection from "./components/PublicationsSection";
import AccomplishmentsSection from "./components/AccomplishmentsSection";
import OpenSourceSection from "./components/OpenSourceSection";
import Footer from "./components/layout/Footer";
import ScrollToHash from "./components/ScrollToHash";
import { sections } from "./data/sections";

function PortfolioSection({ id, intro, children }: {
  id: string;
  intro?: string;
  children: ReactNode;
}) {
  const { title, file } = sections.find((section) => section.id === id)!;

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="file">
      <header className="file-header">
        <h2 id={`${id}-title`}>{title}</h2>
        <span aria-hidden="true">{file}</span>
        {intro && <p>{intro}</p>}
      </header>
      {children}
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <Suspense fallback={null}>
        <ScrollToHash />
      </Suspense>

      <HeroHeading />

      <PortfolioSection id="experience">
        <ExperienceSection />
      </PortfolioSection>

      <PortfolioSection id="stack">
        <StackBox />
      </PortfolioSection>

      <PortfolioSection id="projects">
        <ProjectsSection />
      </PortfolioSection>

      <PortfolioSection id="opensource" intro="Some of my impactful contributions">
        <OpenSourceSection />
      </PortfolioSection>

      <PortfolioSection id="publications">
        <PublicationsSection />
      </PortfolioSection>

      <PortfolioSection id="education">
        <EducationSection />
      </PortfolioSection>

      <PortfolioSection id="blogs">
        <BlogsSection />
      </PortfolioSection>

      <PortfolioSection id="accomplishments">
        <AccomplishmentsSection />
      </PortfolioSection>

      <PortfolioSection id="contact">
        <InfoBox />
      </PortfolioSection>

      <Footer />
    </main>
  );
}

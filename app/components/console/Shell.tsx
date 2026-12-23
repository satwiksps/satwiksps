"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { FileText, GitBranch, Menu, Search, X } from "lucide-react";
import { contactLinks } from "../../data/contact";
import { mainLinks, sections, type ProjectSummary } from "../../data/sections";
import ThemeToggle from "../ThemeToggle";
import CommandPalette from "./CommandPalette";

const statusLinks = [contactLinks.linkedIn, contactLinks.resume, contactLinks.github];

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

// The section being read. Once the page can scroll no further, every section still on screen.
function getSectionInView() {
  let current = "home";
  for (const { id } of sections) {
    const element = document.getElementById(id);
    if (element && element.getBoundingClientRect().top < window.innerHeight * 0.4) current = id;
  }

  const page = document.documentElement;
  const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= page.scrollHeight - 4;
  if (!atEnd) return current;

  const onScreen = sections.filter(({ id }) => {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    return top !== undefined && top > 0 && top < window.innerHeight;
  });
  return onScreen.map(({ id }) => id).join(" ") || current;
}

function FileTree({ projects, activeId, activeSlug, onNavigate }: {
  projects: ProjectSummary[];
  activeId?: string;
  activeSlug?: string;
  onNavigate: (id: string) => void;
}) {
  return (
    <ul className="file-tree">
      {sections.map(({ id, href, file, title, icon: Icon }) => (
        <li key={id}>
          <Link
            href={href}
            className="file-link"
            aria-label={title}
            aria-current={!activeSlug && activeId === id ? "location" : undefined}
            onClick={() => onNavigate(id)}
          >
            <Icon size={15} aria-hidden="true" />
            {file}
          </Link>
          {id === "projects" && (
            <ul>
              {projects.map(({ slug, heading }) => (
                <li key={slug}>
                  <Link
                    href={`/project/${slug}`}
                    className="file-link file-link-nested"
                    aria-label={heading}
                    aria-current={activeSlug === slug ? "page" : undefined}
                    onClick={() => onNavigate("projects")}
                  >
                    {slug}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Shell({ projects, children }: { projects: ProjectSummary[]; children: ReactNode }) {
  const pathname = usePathname();
  const sectionInView = useSyncExternalStore(subscribeToScroll, getSectionInView, () => "home");
  const [lastOpened, setLastOpened] = useState("contact");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);

  const activeSlug = pathname.startsWith("/project/") ? pathname.split("/")[2] : undefined;
  const activeProject = projects.find(({ slug }) => slug === activeSlug);
  const inView = sectionInView.split(" ");
  const readingId = inView.includes(lastOpened) ? lastOpened : inView[inView.length - 1];
  const activeId = pathname === "/" ? readingId : activeProject ? "projects" : undefined;
  const activeSection = sections.find(({ id }) => id === activeId);
  const TabIcon = activeProject || !activeSection ? FileText : activeSection.icon;
  const openFile = activeProject ? `${activeProject.slug}.md` : activeSection?.file ?? "not-found";
  const closeDrawer = () => drawerRef.current?.close();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    // A rotated tablet can cross into the wide layout with the drawer still open.
    const wide = window.matchMedia("(min-width: 960px)");
    const onWide = () => wide.matches && drawerRef.current?.close();

    window.addEventListener("keydown", onKeyDown);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      wide.removeEventListener("change", onWide);
    };
  }, []);

  return (
    <>
      <a href="#content" className="skip-link">Skip to content</a>

      <header className="top-bar">
        <button
          type="button"
          className="icon-button menu-button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => drawerRef.current?.showModal()}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <Link href="/" className="top-brand" aria-label="satwiksps home">
          <Image src="/images/satwiksps-dp.png" alt="" width={28} height={28} loading="eager" />
          <span>satwiksps</span>
        </Link>
        <p className="open-file">
          <TabIcon size={15} aria-hidden="true" />
          <span>{openFile}</span>
        </p>
        <button
          type="button"
          className="search-button"
          aria-label="Search the site"
          aria-keyshortcuts="Control+K Meta+K"
          onClick={() => setPaletteOpen(true)}
        >
          <Search size={17} aria-hidden="true" />
          <span>Go to</span>
          <kbd>Ctrl K</kbd>
        </button>
        <ThemeToggle />
      </header>

      <nav className="side-bar" aria-label="Files">
        <FileTree projects={projects} activeId={activeId} activeSlug={activeSlug} onNavigate={setLastOpened} />
      </nav>

      <div id="content" tabIndex={-1}>{children}</div>

      <div className="status-bar">
        <span><GitBranch size={13} aria-hidden="true" /> main</span>
        <span>{activeProject?.heading ?? activeSection?.title ?? "Page not found"}</span>
        <ul>
          {statusLinks.map(({ label, href }) => (
            <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>
          ))}
        </ul>
      </div>

      <nav className="tab-bar" aria-label="Main navigation">
        {mainLinks.map(({ id, label, covers, section: { href, icon: Icon } }) => (
          <Link
            key={id}
            href={href}
            aria-current={activeId && covers.includes(activeId) ? "location" : undefined}
            onClick={() => setLastOpened(id)}
          >
            <Icon size={20} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>

      <dialog
        ref={drawerRef}
        className="drawer"
        aria-label="Menu"
        onClick={(event) => event.target === event.currentTarget && closeDrawer()}
      >
        <div className="drawer-body">
          <div className="drawer-head">
            <span>satwiksps</span>
            <button type="button" className="icon-button" aria-label="Close menu" onClick={closeDrawer}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="All sections">
            <FileTree
              projects={projects}
              activeId={activeId}
              activeSlug={activeSlug}
              onNavigate={(id) => {
                setLastOpened(id);
                closeDrawer();
              }}
            />
          </nav>
        </div>
      </dialog>

      {paletteOpen && <CommandPalette projects={projects} onClose={() => setPaletteOpen(false)} />}
    </>
  );
}

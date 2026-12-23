import {
  BriefcaseBusiness,
  FolderCode,
  GitPullRequest,
  GraduationCap,
  House,
  Layers,
  Mail,
  Newspaper,
  ScrollText,
  Trophy,
  type LucideIcon,
} from "lucide-react";

export type Section = {
  id: string;
  href: string;
  title: string;
  file: string;
  icon: LucideIcon;
};

export const sections: Section[] = [
  { id: "home", href: "/", title: "Home", file: "satwiksps", icon: House },
  { id: "experience", href: "/#experience", title: "Experience", file: "experience.md", icon: BriefcaseBusiness },
  { id: "stack", href: "/#stack", title: "Stack", file: "stack.json", icon: Layers },
  { id: "projects", href: "/#projects", title: "Projects", file: "projects/", icon: FolderCode },
  { id: "opensource", href: "/#opensource", title: "Open Source Contributions", file: "opensource.log", icon: GitPullRequest },
  { id: "publications", href: "/#publications", title: "Publications", file: "publications.bib", icon: ScrollText },
  { id: "education", href: "/#education", title: "Education", file: "education.md", icon: GraduationCap },
  { id: "blogs", href: "/#blogs", title: "Blogs", file: "blogs.md", icon: Newspaper },
  { id: "accomplishments", href: "/#accomplishments", title: "Accomplishments", file: "accomplishments.md", icon: Trophy },
  { id: "contact", href: "/#contact", title: "Contact info", file: "contact.md", icon: Mail },
];

// The five destinations in the bottom bar on small screens, and the sections each one stays lit for.
export const mainLinks = [
  { id: "home", label: "Home", covers: ["home"] },
  { id: "experience", label: "Experience", covers: ["experience", "stack"] },
  { id: "projects", label: "Projects", covers: ["projects", "opensource"] },
  { id: "publications", label: "Publications", covers: ["publications", "education"] },
  { id: "blogs", label: "Blog", covers: ["blogs", "accomplishments", "contact"] },
].map((link) => ({ ...link, section: sections.find(({ id }) => id === link.id)! }));

export type ProjectSummary = { slug: string; heading: string; subheading: string };

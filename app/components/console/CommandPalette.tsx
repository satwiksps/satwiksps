"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, FileText, Search, X } from "lucide-react";
import { contactLinks } from "../../data/contact";
import { sections, type ProjectSummary } from "../../data/sections";

type Item = { label: string; hint: string; href: string; icon: typeof FileText };

export default function CommandPalette({ projects, onClose }: { projects: ProjectSummary[]; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  const items: Item[] = [
    ...sections.map(({ title, file, href, icon }) => ({ label: title, hint: file, href, icon })),
    ...projects.map(({ slug, heading, subheading }) => ({
      label: heading,
      hint: subheading,
      href: `/project/${slug}`,
      icon: FileText,
    })),
    ...Object.values(contactLinks).map(({ label, href }) => ({
      label,
      hint: href.startsWith("mailto:") ? "Email" : "Opens in a new tab",
      href,
      icon: ArrowUpRight,
    })),
  ];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = items.filter(({ label, hint }) => {
    const text = `${label} ${hint}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    document.getElementById(`palette-${selected}`)?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  function open({ href }: Item) {
    dialogRef.current?.close();
    if (href.startsWith("/")) router.push(href);
    else if (href.startsWith("mailto:")) window.location.href = href;
    else window.open(href, "_blank", "noopener,noreferrer");
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length) {
        setSelected((selected + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length);
      }
    }
    if (event.key === "Enter" && results[selected]) {
      event.preventDefault();
      open(results[selected]);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Go to"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
    >
      <div className="palette-body">
        <div className="palette-field">
          <Search size={18} aria-hidden="true" />
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results.length ? `palette-${selected}` : undefined}
            aria-label="Go to a section, project or profile"
            placeholder="Section, project or profile"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={onKeyDown}
          />
          <button type="button" className="icon-button" aria-label="Close search" onClick={() => dialogRef.current?.close()}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <ul id="palette-results" role="listbox" aria-label="Results">
          {results.map((item, index) => (
            <li
              key={item.href}
              id={`palette-${index}`}
              role="option"
              aria-selected={index === selected}
              onPointerMove={() => index !== selected && setSelected(index)}
              onClick={() => open(item)}
            >
              <item.icon size={16} aria-hidden="true" />
              <span>{item.label}</span>
              <span>{item.hint}</span>
            </li>
          ))}
        </ul>
        {!results.length && <p className="palette-empty">Nothing matches “{query}”.</p>}
      </div>
    </dialog>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { contactLinks } from "../../data/contact";
import { sections, type ProjectSummary } from "../../data/sections";
import { toggleTheme } from "../ThemeToggle";

const suggestions = ["help", "projects", "experience", "open harbor", "contact"];
const aliases: Record<string, string> = { blog: "blogs", oss: "opensource", "~": "home", "..": "home" };
const profiles = Object.entries(contactLinks).map(([key, link]) => ({ command: key.toLowerCase(), ...link }));

export default function Terminal({ projects, roles }: { projects: ProjectSummary[]; roles: string[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const history = useRef<string[]>([]);
  const historyIndex = useRef(0);
  const [value, setValue] = useState("");
  const [output, setOutput] = useState("");

  const slugs = projects.map(({ slug }) => slug);
  const commands = [
    "help", "ls", "whoami", "theme", "clear",
    ...sections.map(({ id }) => id),
    ...slugs,
    ...slugs.map((slug) => `open ${slug}`),
    ...profiles.map(({ command }) => command),
  ];

  function run(line: string) {
    const words = line.trim().toLowerCase().split(/\s+/);
    const isOpening = ["open", "cd", "cat", "goto"].includes(words[0]);
    const command = words[0];
    const name = (isOpening ? words[1] ?? "" : command)
      .replace(/^\.\//, "")
      .replace(/^projects\/(?=.)/, "")
      .replace(/\/$/, "")
      .replace(/\.(md|json|log|bib)$/, "");
    const target = aliases[name] ?? name;

    if (!command) return "";
    if (command === "clear") return "";
    if (command === "whoami") return `Satwik Sai Prakash Sahoo\n${roles.join(", ")}`;
    if (command === "ls") return sections.slice(1).map(({ file }) => file).join("  ");
    if (command === "theme") {
      toggleTheme();
      return "Switched the theme.";
    }
    if (command === "help") {
      return [
        `Sections: ${sections.slice(1).map(({ id }) => id).join(", ")}`,
        `Projects: ${slugs.join(", ")}`,
        `Profiles: ${profiles.map(({ command: profile }) => profile).join(", ")}`,
        "Also: ls, whoami, theme, clear",
      ].join("\n");
    }

    const section = sections.find(({ id }) => id === target);
    if (section) {
      router.push(section.href);
      return `Opening ${section.file}`;
    }
    const project = projects.find(({ slug }) => slug === target);
    if (project) {
      router.push(`/project/${project.slug}`);
      return `Opening ${project.slug}.md`;
    }
    const profile = profiles.find(({ command: key }) => key === target);
    if (profile) {
      if (profile.href.startsWith("mailto:")) window.location.href = profile.href;
      else window.open(profile.href, "_blank", "noopener,noreferrer");
      return `Opening ${profile.label}`;
    }
    if (isOpening) {
      return name ? `${name}: no such file. Type ls to see them all.` : `${command}: which one? Try: ${command} harbor`;
    }
    return `${command}: command not found. Type help to see what works.`;
  }

  function submit(line: string) {
    if (line.trim()) history.current.push(line.trim());
    historyIndex.current = history.current.length;
    setOutput(run(line));
    setValue("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      if (!history.current.length) return;
      event.preventDefault();
      const next = historyIndex.current + (event.key === "ArrowUp" ? -1 : 1);
      historyIndex.current = Math.max(0, Math.min(history.current.length, next));
      setValue(history.current[historyIndex.current] ?? "");
    }
    // Tab completes a half-typed command, and moves focus as usual when there is nothing to complete.
    if (event.key === "Tab" && !event.shiftKey && value.trim()) {
      const match = commands.find((command) => command.startsWith(value.toLowerCase()) && command !== value.toLowerCase());
      if (match) {
        event.preventDefault();
        setValue(match);
      }
    }
  }

  return (
    <div className="terminal">
      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          submit(value);
        }}
        onClick={() => inputRef.current?.focus()}
      >
        <span className="prompt" aria-hidden="true"><b>satwiksps</b> <i>~</i></span>
        <input
          ref={inputRef}
          type="text"
          aria-label="Type a command"
          placeholder="type help, projects, open harbor ..."
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </form>
      <ul className="terminal-suggestions" aria-label="Commands to try">
        {suggestions.map((command) => (
          <li key={command}>
            <button type="button" onClick={() => submit(command)}>{command}</button>
          </li>
        ))}
      </ul>
      <p className="terminal-output" role="status">{output}</p>
    </div>
  );
}

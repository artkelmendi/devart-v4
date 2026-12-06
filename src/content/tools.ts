import {
  siC,
  siCplusplus,
  siPython,
  siLinux,
  siGit,
  siDocker,
  siJenkins,
  siGitlab,
  siCmake,
  siGnubash,
  siTypescript,
  siReact,
  siNextdotjs,
  siNodedotjs,
  siGsap,
  siThreedotjs,
  siWebgl,
  siTailwindcss,
  siPostgresql,
  siFigma,
  siVercel,
  siGithubactions,
  type SimpleIcon,
} from "simple-icons";

/**
 * Logo marquee rows (icons from simple-icons, CC0). Reorder or swap freely.
 * TODO(Art): confirm the systems row matches the tools you actually use.
 */
export type Tool = { name: string; icon: SimpleIcon };

export const toolRows: { label: string; tools: Tool[] }[] = [
  {
    label: "Web & motion",
    tools: [
      { name: "TypeScript", icon: siTypescript },
      { name: "React", icon: siReact },
      { name: "Next.js", icon: siNextdotjs },
      { name: "Node.js", icon: siNodedotjs },
      { name: "GSAP", icon: siGsap },
      { name: "Three.js", icon: siThreedotjs },
      { name: "WebGL", icon: siWebgl },
      { name: "Tailwind CSS", icon: siTailwindcss },
      { name: "PostgreSQL", icon: siPostgresql },
      { name: "Figma", icon: siFigma },
      { name: "Vercel", icon: siVercel },
    ],
  },
  {
    label: "Systems & delivery",
    tools: [
      { name: "C", icon: siC },
      { name: "C++", icon: siCplusplus },
      { name: "Python", icon: siPython },
      { name: "Linux", icon: siLinux },
      { name: "Git", icon: siGit },
      { name: "CMake", icon: siCmake },
      { name: "Bash", icon: siGnubash },
      { name: "Docker", icon: siDocker },
      { name: "Jenkins", icon: siJenkins },
      { name: "GitLab CI", icon: siGitlab },
      { name: "GitHub Actions", icon: siGithubactions },
    ],
  },
];

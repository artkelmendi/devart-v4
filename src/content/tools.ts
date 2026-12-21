import type { ActId } from "@/components/toolbox/acts";

/**
 * The toolbox: the names, and the act each one plays (components/toolbox/acts.ts).
 * TODO(Art): confirm the day row matches the tools you actually use.
 */
export type Tool = { name: string; act: ActId };

export const toolGroups: { label: string; tools: Tool[] }[] = [
  {
    label: "By day",
    tools: [
      { name: "C", act: "c" },
      { name: "C++", act: "cpp" },
      { name: "Python", act: "python" },
      { name: "Linux", act: "linux" },
      { name: "Git", act: "git" },
      { name: "Bash", act: "bash" },
      { name: "CMake", act: "cmake" },
      { name: "Docker", act: "docker" },
      { name: "Jenkins", act: "jenkins" },
      { name: "GitLab CI", act: "gitlab" },
      { name: "GitHub Actions", act: "actions" },
    ],
  },
  {
    label: "By night",
    tools: [
      { name: "TypeScript", act: "typescript" },
      { name: "React", act: "react" },
      { name: "Next.js", act: "next" },
      { name: "Node.js", act: "node" },
      { name: "GSAP", act: "gsap" },
      { name: "Three.js", act: "three" },
      { name: "WebGL", act: "webgl" },
      { name: "Figma", act: "figma" },
      { name: "Tailwind CSS", act: "tailwind" },
      { name: "PostgreSQL", act: "postgres" },
      { name: "Vercel", act: "vercel" },
    ],
  },
];

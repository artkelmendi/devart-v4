import type { Metadata } from "next";
import { HomePage } from "@/sections/HomePage";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("home", "en");

export default function Page() {
  return <HomePage lang="en" />;
}

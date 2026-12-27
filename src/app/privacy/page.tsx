import type { Metadata } from "next";
import { LegalPage } from "@/sections/legal/LegalPage";
import { LangProvider } from "@/components/Lang";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("privacy", "en");

export default function Page() {
  return (
    <LangProvider lang="en" page="privacy">
      <LegalPage doc="privacy" />
    </LangProvider>
  );
}

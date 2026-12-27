import type { Metadata } from "next";
import { LegalPage } from "@/sections/legal/LegalPage";
import { LangProvider } from "@/components/Lang";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("privacy", "sq");

export default function Page() {
  return (
    <LangProvider lang="sq" page="privacy">
      <LegalPage doc="privacy" />
    </LangProvider>
  );
}

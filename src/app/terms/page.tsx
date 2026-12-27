import type { Metadata } from "next";
import { LegalPage } from "@/sections/legal/LegalPage";
import { LangProvider } from "@/components/Lang";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("terms", "en");

export default function Page() {
  return (
    <LangProvider lang="en" page="terms">
      <LegalPage doc="terms" />
    </LangProvider>
  );
}

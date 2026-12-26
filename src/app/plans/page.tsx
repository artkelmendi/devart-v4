import type { Metadata } from "next";
import { PlansPage } from "@/sections/plans/PlansPage";
import { LangProvider } from "@/components/Lang";
import { ENTER_SCRIPT } from "@/components/plans/arrive";
import { pageMeta, plansLd, ld } from "@/lib/seo";

export const metadata: Metadata = pageMeta("plans", "en");

export default function Page() {
  return (
    <LangProvider lang="en" page="plans">
      {/* before any of the page, so its first frame is already the intro's first frame */}
      <script dangerouslySetInnerHTML={{ __html: ENTER_SCRIPT }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(plansLd("en")) }} />
      <PlansPage />
    </LangProvider>
  );
}

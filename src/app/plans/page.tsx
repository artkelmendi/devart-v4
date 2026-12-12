import type { Metadata } from "next";
import { PlansPage } from "@/sections/plans/PlansPage";
import { ENTER_SCRIPT } from "@/components/plans/PlansTitle";
import { pageMeta, PAGES, plansLd, ld } from "@/lib/seo";

export const metadata: Metadata = pageMeta(PAGES.plans);

export default function Page() {
  return (
    <>
      {/* before any of the page, so its first frame is already the intro's first frame */}
      <script dangerouslySetInnerHTML={{ __html: ENTER_SCRIPT }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(plansLd) }} />
      <PlansPage />
    </>
  );
}

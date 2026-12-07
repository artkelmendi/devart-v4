import type { Metadata } from "next";
import { PlansPage } from "@/sections/plans/PlansPage";
import { ENTER_SCRIPT } from "@/components/plans/PlansTitle";

export const metadata: Metadata = {
  title: "Plans — devart.",
  description:
    "Website, Instagram and video plans from devart.: a website kept running all year, posts designed every month and short videos edited. No price list: a clear quote for your size of business.",
  openGraph: {
    title: "Plans — devart.",
    description: "A website kept running all year, Instagram designed every month, and video. Each plan is the one before it, plus one more thing.",
    type: "website",
  },
};

export default function Page() {
  return (
    <>
      {/* before any of the page, so its first frame is already the intro's first frame */}
      <script dangerouslySetInnerHTML={{ __html: ENTER_SCRIPT }} />
      <PlansPage />
    </>
  );
}

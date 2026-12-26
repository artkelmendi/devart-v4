import type { Metadata } from "next";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: { absolute: "Page not found — devart." },
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

/** GitHub Pages serves this (404.html) for any address under the site that doesn't exist */
export default function NotFound() {
  return (
    <main className="shell flex min-h-svh flex-col justify-center py-[var(--section-y)]">
      <h1 className="type-h2 max-w-[14ch]">This page isn’t here.</h1>
      <p className="mt-6 max-w-[40ch] text-stone">The address may have changed. Everything is on the studio page, and the plans have their own.</p>
      <p lang="sq" className="mt-3 max-w-[40ch] text-stone">
        Kjo faqe nuk ekziston. Gjithçka gjendet te{" "}
        <a href={asset("/sq/")} className="underline decoration-ivory/30 underline-offset-[0.3em] hover:decoration-ivory">
          faqja kryesore
        </a>
        .
      </p>
      <div className="mt-10 flex flex-wrap gap-6 text-[1.0625rem]">
        <a href={asset("/")} className="underline decoration-ivory/30 underline-offset-[0.3em] hover:decoration-ivory">
          The studio page
        </a>
        <a href={asset("/plans/")} className="underline decoration-ivory/30 underline-offset-[0.3em] hover:decoration-ivory">
          The plans
        </a>
      </div>
    </main>
  );
}

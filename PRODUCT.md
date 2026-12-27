# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router, static export) + GSAP (ScrollTrigger, SplitText, ScrambleText) + Lenis smooth scroll + raw WebGL shaders. Chosen by the user. Deploy target follows the user's other sites (GitHub Pages static export); not deployed yet.

## Users

Small and mid-size businesses, founders and agencies looking for a freelance developer who can deliver motion design, a full-stack product, or a business website. They arrive from a referral, a client's site, or a social link and decide within a minute whether this person can be trusted with their project.

## Product Purpose

The personal studio site of Art Kelmendi, trading as **devart.** It shows that one engineer can carry a project from motion and interface to back end and deploy, and it turns that impression into a project inquiry.

## Positioning

Art is a full-time software engineer in telecom R&D (embedded C/C++ for baseband and radio, CI/CD, test automation) who takes freelance work in his free time. The rigor of real-time embedded work (timing budgets, tests on every change, nothing ships unverified) is the claim a typical web freelancer cannot truthfully copy.

## Operating Context

Freelance work happens alongside a full-time job. Clients so far are local businesses (farm, industrial laundry, hotel supplies, architect, phone/e-mobility shop, menswear store), several with Albanian-first or bilingual SQ/EN sites.

## Capabilities and Constraints

- Services: motion design (scroll storytelling, logo/type animation, WebGL), full-stack products, websites for business.
- Employer must NOT be named on the site (user decision). Say "telecom R&D" / "baseband and radio" generically. No employer logos.
- Contact email is a placeholder (`hello@devart.build`; the domain devart.build is chosen, not bought yet) until the user supplies the real one.
- Every animation and component must be reusable and easy to change; content lives in data files, not inside section markup.

## Brand Commitments

- Name and logo: **devart.** wordmark only (Outfit Medium, -0.08em tracking, outlined vectors from the brand package). The three-shape symbol is NOT to be used anywhere (user dislikes it).
- Brand colours from the package: Ink #171717, Ivory #F5F1EA, Pine #34483F, Stone #D9D2C9. The package's dusty rose (#C88E9C) was rejected by the user (2026-12-06), then amber; the user chose ice blue #8FB8FF (deep #2451A2 for text on light fields), set as the single `--color-accent` token. The Full-stack card's pine field was also rejected; it uses the deep ice #2451A2.
- User-pinned look: dark background, white-ish light text, one more colour where it helps. Professional, not "AI slop".
- User-pinned components: logo reveal preloader; hero with the devart. wordmark and real text effects; scroll-reactive background of lines that follow the scroll with a soft glow travelling along it and hover interaction; stacking scroll cards; logo marquee; shaders.

## Evidence on Hand

- Logo vectors: `Documents/ChatGPT/devart/Devart-Brand-Package/03-SVG/devart-logo-lockup.svg` (wordmark paths reused in `src/components/brand/Wordmark.tsx`).
- Live client work (screenshots captured 2026-12-06 into `public/work/`): Aure Berries (aureberries.com — domain currently serves a GitHub Pages 404; github.io copy works), Eco Clean (ecc-ks.com), Great Prosperity hotel supplies (gphotelsupplies.com), Curri Architects (curriarch.com), ZIPO Mobil Shop (artkelmendi.github.io/ziposhop), Wolf Shop (wolfshop.style).
- No testimonials, client logos, stats, prices, portrait photo or years-of-experience figures exist. Do not invent them.

## Product Principles

1. Prove, don't claim: show live demos and real shipped sites instead of adjectives.
2. Engineering rigor is the differentiator; let it show in the details (timing, performance, correctness).
3. Motion serves reading: every effect must leave content legible and reachable.
4. Easy to change: content in data files, motion as reusable primitives.

## Accessibility & Inclusion

Respect `prefers-reduced-motion` (no smooth-scroll hijack, no intro, static background). Keyboard reachable, visible focus, WCAG AA contrast on all text.

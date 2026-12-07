import { asset } from "@/lib/asset";
import { example, type Product } from "@/content/plans";

/** a photo of the example shop (public/plans/esenca) */
export const shot = (name: string) => asset(`/plans/esenca/${name}.webp`);
export const product = (id: Product["id"]) => example.products.find((p) => p.id === id)!;

/** 1 pt of a 440 pt phone screen, in cqw of that screen */
export const pt = (n: number) => `${(n * 100) / 440}cqw`;

/** Instagram's own interface colours (light mode) */
export const IG = {
  bg: "#ffffff",
  ink: "#0c1014",
  grey: "#737373",
  button: "#efefef",
  link: "#00376b",
  line: "#dbdbdb",
  font: '"SF Pro Text",-apple-system,system-ui,"Segoe UI",sans-serif',
};

/** the example shop's own look: black and white, an editorial serif, a plum accent, a red for sale */
export const SHOP = {
  ink: "#141414",
  grey: "#6f6a66",
  line: "#e9e5e0",
  soft: "#f6f2ed",
  plum: "#4b2340",
  sale: "#c0262d",
  serif: "var(--font-serif), Georgia, serif",
  sans: "var(--font-archivo), ui-sans-serif, system-ui, sans-serif",
};

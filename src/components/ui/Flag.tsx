import type { Lang } from "@/content/copy";

/** A language's flag, round: Albania's for Albanian, Britain's for English. Decoration beside the language's code, never on its own. */
export function Flag({ of, className = "" }: { of: Lang; className?: string }) {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true" className={`block shrink-0 rounded-full ${className}`}>
      {of === "sq" ? (
        <>
          <path fill="#e41e20" d="M0 0h30v30H0z" />
          <path transform="translate(15 15.3) scale(.24) translate(-50 -51.5)" d="M50 33L51.6 27L52 21L51.4 16L53.6 11.5L58 9.4L62.4 10.4L65 12.8L70.4 14.6L72.6 18.6L67.6 17.6L69.6 21.4L64 20.2L60.4 22.4L60 27L62.4 31.6L67 33L71.4 29.4L75.6 22.6L80.4 15.4L77.6 25.4L87.4 18.6L80.6 29.4L92.6 24.4L82.8 34L95.8 32L83.8 38.8L96.6 40.6L83.4 43.4L95.6 48.8L82 47.6L92.4 56L79 51.6L87 61.6L75.4 54.6L79.4 64.2L71.4 56.6L70.6 60L68.4 64.4L70.4 69.4L75.6 71.6L81.6 70.2L79.4 73.6L84 76.4L78.8 77L80 81.6L75.2 78.8L73.4 83.4L71.2 77.6L65.8 74.6L61.6 71.6L60.4 75L63.4 82.6L58.6 81L58 88.4L54 85.4L50 94L46 85.4L42 88.4L41.4 81L36.6 82.6L39.6 75L38.4 71.6L34.2 74.6L28.8 77.6L26.6 83.4L24.8 78.8L20 81.6L21.2 77L16 76.4L20.6 73.6L18.4 70.2L24.4 71.6L29.6 69.4L31.6 64.4L29.4 60L28.6 56.6L20.6 64.2L24.6 54.6L13 61.6L21 51.6L7.6 56L18 47.6L4.4 48.8L16.6 43.4L3.4 40.6L16.2 38.8L4.2 32L17.2 34L7.4 24.4L19.4 29.4L12.6 18.6L22.4 25.4L19.6 15.4L24.4 22.6L28.6 29.4L33 33L37.6 31.6L40 27L39.6 22.4L36 20.2L30.4 21.4L32.4 17.6L27.4 18.6L29.6 14.6L35 12.8L37.6 10.4L42 9.4L46.4 11.5L48.6 16L48 21L48.4 27Z" />
        </>
      ) : (
        <g transform="translate(-15 0)">
          <clipPath id="flag-en">
            <path d="M30 15h30v15zv15H0zH0V0zV0h30z" />
          </clipPath>
          <path fill="#012169" d="M0 0h60v30H0z" />
          <path stroke="#fff" strokeWidth="6" d="M0 0l60 30m0-30L0 30" />
          <path stroke="#c8102e" strokeWidth="4" clipPath="url(#flag-en)" d="M0 0l60 30m0-30L0 30" />
          <path stroke="#fff" strokeWidth="10" d="M30 0v30M0 15h60" />
          <path stroke="#c8102e" strokeWidth="6" d="M30 0v30M0 15h60" />
        </g>
      )}
    </svg>
  );
}

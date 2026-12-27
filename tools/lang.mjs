// After the build: the pages share one layout, whose <html> says lang="en". Write lang="sq" into the
// Albanian ones, for whoever reads the files without running scripts.
import { readFileSync, writeFileSync } from "node:fs";

for (const file of ["out/sq/index.html", "out/sq/plans/index.html", "out/sq/privacy/index.html", "out/sq/terms/index.html"]) {
  const html = readFileSync(file, "utf8");
  if (!html.includes('<html lang="en"')) throw new Error(`${file}: no <html lang="en"> to change`);
  writeFileSync(file, html.replace('<html lang="en"', '<html lang="sq"'));
}

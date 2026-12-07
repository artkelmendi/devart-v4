# Bottle renders for /plans

The example perfume shop's product photos (`public/plans/esenca/`) are rendered here with three.js
in headless Chromium: glass with a liquid line, a softbox studio, contact shadows, a cyclorama.

    cd tools/bottles
    npm i --no-save three@0.180 playwright-core
    node render.mjs shots.json out            # all shots, at 2x, as PNG
    node render.mjs shots.json out camp-      # only names containing "camp-"

Then downsize to WebP (Pillow): pack 540×720 q80, camp 720×900 q82, banner 1440×408 q84,
reel 540×960 q82; the turn (`spin-00..23`) goes into one 6×4 sheet of 432×768 frames, q76.
Bottles and their labels are defined in `P` in scene.js; shots (backdrop, plinth, camera) in shots.json.

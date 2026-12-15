// Twin Lanterns — Make.fun entry point.
// Copies game/ and screenshots/ beside this file into the output
// directory, then writes dossier.json via the vendored buildDossier.
// Node 22, standard library only.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  mkdirSync(out, { recursive: true });
  for (const dir of ["game", "screenshots"]) {
    const src = join(here, dir);
    if (!existsSync(src)) {
      throw new Error(`missing required directory: ${src}`);
    }
    cpSync(src, join(out, dir), { recursive: true });
  }
  const dossier = buildDossier(out, caps);
  // buildDossier returns the dossier as UTF-8 JSON bytes; decode and write
  // it verbatim so dossier.json is a JSON document, not an encoded blob.
  const text =
    typeof dossier === "string"
      ? dossier
      : dossier instanceof Uint8Array
        ? Buffer.from(dossier).toString("utf8")
        : JSON.stringify(dossier, null, 2);
  writeFileSync(join(out, "dossier.json"), text.endsWith("\n") ? text : text + "\n", "utf8");
  console.log(`dossier written to ${join(out, "dossier.json")} (${text.length} chars)`);
}

try {
  main();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

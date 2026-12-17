import { build } from "esbuild";
import { cpSync } from "node:fs";
cpSync("public", "dist", { recursive: true });
await build({
  entryPoints: { store: "src/main.js" },
  bundle: true,
  minify: true,
  outdir: "dist",
  assetNames: "assets/[name]",
  loader: { ".woff2": "file", ".woff": "file" },
});

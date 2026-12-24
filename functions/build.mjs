import { copyFile, mkdir } from "node:fs/promises";
import getAbsoluteFSPath from "swagger-ui-dist/absolute-path.js";
import { build } from "esbuild";

// A função serve somente os arquivos públicos do Swagger nesta pasta.
await mkdir("dist/neon/swagger", { recursive: true });
for (const file of [
  "swagger-ui.css", "swagger-ui-bundle.js", "swagger-ui-standalone-preset.js",
  "favicon-16x16.png", "favicon-32x32.png"
]) {
  await copyFile(getAbsoluteFSPath() + "/" + file, "dist/neon/swagger/" + file);
}

// Empacote o JavaScript do tsc para manter os decorators e a injeção do Nest.
await build({
  entryPoints: ["functions/pedidos.mjs"],
  outfile: "dist/neon/index.mjs",
  platform: "node",
  target: "node24",
  format: "esm",
  bundle: true,
  keepNames: true,
  banner: {
    js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url), __dirname = import.meta.dirname, __filename = import.meta.filename;'
  },
  // Módulos opcionais do Nest que a API HTTP não utiliza.
  external: ["@nestjs/microservices", "@nestjs/websockets", "class-transformer/storage"]
});

import { build } from "esbuild";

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

import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  auth: false,
  envFiles: [".env.neon"],
  functions: {
    pedidos: {
      name: "naPorta API",
      source: "./dist/neon/index.mjs",
      bundler: "none",
      env: {
        JWT_SECRET: { value: process.env.JWT_SECRET, required: true }
      }
    }
  },
  branch: branch => branch.isDefault || branch.exists ? {} : { ttl: "7d" }
});

import { defineConfig, loadEnv } from "vite";
import { fileURLToPath } from "node:url";

const frontendRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, fileURLToPath(new URL("../", import.meta.url)), "");
  const apiPort = environment.PORT || process.env.PORT || "3000";
  return {
    root: frontendRoot,
    server: {
      proxy: {
        "/api": {
          target: environment.VITE_API_TARGET || `http://localhost:${apiPort}`,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: "../dist",
      emptyOutDir: true,
    },
  };
});

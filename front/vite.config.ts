import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import { apiProxy } from "./apiProxy.ts";

const API_TARGET_VARIABLE = "API_PROXY_TARGET";

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), API_TARGET_VARIABLE), ...process.env };
  const proxy = apiProxy(env[API_TARGET_VARIABLE] || undefined);

  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
    test: {
      environment: "jsdom",
      include: ["test/**/*.test.{ts,tsx}"],
      setupFiles: ["./test/setup.ts"],
    },
  };
});

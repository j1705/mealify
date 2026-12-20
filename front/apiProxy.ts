import type { ProxyOptions } from "vite";
import { API_BASE_PATH } from "./src/config.ts";

export const DEFAULT_API_TARGET = "http://localhost:3000";

const API_BASE_PATH_AT_START = new RegExp(`^${API_BASE_PATH}(?=[/?]|$)`);

function stripApiBasePath(path: string): string {
  return path.replace(API_BASE_PATH_AT_START, "") || "/";
}

export function apiProxy(target: string = DEFAULT_API_TARGET): Record<string, ProxyOptions> {
  return {
    [API_BASE_PATH]: { target, changeOrigin: true, rewrite: stripApiBasePath },
  };
}

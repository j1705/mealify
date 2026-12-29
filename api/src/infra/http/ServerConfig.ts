import { Environment, optionalBoolean, optionalPort, optionalText } from "../config/environment";

export const DEFAULT_HOST = "127.0.0.1";
export const DEFAULT_PORT = 3000;
export const DEFAULT_CORS_ORIGIN = "http://localhost:5173";

export type ServerConfig = {
  host: string;
  port: number;
  corsOrigin: string;
  secureCookies: boolean;
};

export function readServerConfig(env: Environment): ServerConfig {
  return {
    host: optionalText(env, "HOST", DEFAULT_HOST),
    port: optionalPort(env, "PORT", DEFAULT_PORT),
    corsOrigin: optionalText(env, "CORS_ORIGIN", DEFAULT_CORS_ORIGIN),
    secureCookies: optionalBoolean(env, "COOKIE_SECURE", false),
  };
}

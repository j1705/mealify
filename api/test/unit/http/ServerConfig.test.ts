import {
  DEFAULT_CORS_ORIGIN,
  DEFAULT_HOST,
  DEFAULT_PORT,
  readServerConfig,
} from "../../../src/infra/http/ServerConfig";

describe("readServerConfig", () => {
  test("Should read the host, the port and the allowed origin", () => {
    expect(
      readServerConfig({ HOST: "0.0.0.0", PORT: "4000", CORS_ORIGIN: "http://front.local" }),
    ).toEqual({
      host: "0.0.0.0",
      port: 4000,
      corsOrigin: "http://front.local",
      secureCookies: false,
    });
  });

  test.each([{}, { HOST: "", PORT: "", CORS_ORIGIN: "", COOKIE_SECURE: "" }])(
    "Should fall back to the defaults when the settings are missing or empty: %p",
    (env) => {
      expect(readServerConfig(env)).toEqual({
        host: DEFAULT_HOST,
        port: DEFAULT_PORT,
        corsOrigin: DEFAULT_CORS_ORIGIN,
        secureCookies: false,
      });
    },
  );

  test("Should only accept local connections by default", () => {
    expect(DEFAULT_HOST).toBe("127.0.0.1");
  });

  test.each(["abc", "0", "-1", "65536", "1e3", " 3000"])(
    "Should throw when PORT is not a valid port: %p",
    (port) => {
      expect(() => readServerConfig({ PORT: port })).toThrow("Invalid environment variable: PORT");
    },
  );

  test.each([
    ["true", true],
    ["false", false],
  ])("Should read COOKIE_SECURE=%p as %p", (value, secureCookies) => {
    expect(readServerConfig({ COOKIE_SECURE: value }).secureCookies).toBe(secureCookies);
  });

  test.each(["yes", "1", "TRUE", " true"])(
    "Should throw when COOKIE_SECURE is not true or false: %p",
    (value) => {
      expect(() => readServerConfig({ COOKIE_SECURE: value })).toThrow(
        "Invalid environment variable: COOKIE_SECURE",
      );
    },
  );
});

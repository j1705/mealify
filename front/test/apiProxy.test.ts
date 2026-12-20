import { describe, expect, test } from "vitest";
import { apiProxy } from "../apiProxy";

function rewriteOf(proxy: ReturnType<typeof apiProxy>) {
  const rewrite = proxy["/api"]?.rewrite;
  if (!rewrite) throw new Error("the /api route has no rewrite");
  return rewrite;
}

describe("apiProxy", () => {
  test("forwards /api to the local API by default", () => {
    expect(apiProxy()["/api"]?.target).toBe("http://localhost:3000");
  });

  test("forwards /api to the given target", () => {
    expect(apiProxy("http://localhost:3100")["/api"]?.target).toBe("http://localhost:3100");
  });

  test("drops the /api prefix before reaching the API", () => {
    const rewrite = rewriteOf(apiProxy());

    expect(rewrite("/api/items?page=1")).toBe("/items?page=1");
    expect(rewrite("/api/auth/me")).toBe("/auth/me");
  });

  test("keeps a path that only starts with the same letters", () => {
    expect(rewriteOf(apiProxy())("/apiary")).toBe("/apiary");
  });
});

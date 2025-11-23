import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  const ctx: TrpcContext = {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("github router", () => {
  it("should fetch GitHub user information", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.github.getUserInfo();

    expect(result).toHaveProperty("login");
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("avatar_url");
    expect(result).toHaveProperty("html_url");
    expect(typeof result.login).toBe("string");
    expect(typeof result.id).toBe("number");
  });

  it("should fetch GitHub repositories", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.github.getRepos();

    expect(Array.isArray(result)).toBe(true);
    // User may have 0 repos, which is valid
  });

  it("should return valid GitHub user structure", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.github.getUserInfo();

    // Verify essential GitHub API fields
    expect(result).toHaveProperty("public_repos");
    expect(result).toHaveProperty("followers");
    expect(result).toHaveProperty("following");
    expect(result).toHaveProperty("created_at");
    expect(result).toHaveProperty("updated_at");
    expect(typeof result.public_repos).toBe("number");
    expect(typeof result.followers).toBe("number");
    expect(typeof result.following).toBe("number");
  });
});

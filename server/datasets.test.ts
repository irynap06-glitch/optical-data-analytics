import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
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

describe("datasets router", () => {
  it("should list datasets for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.datasets.list();

    expect(Array.isArray(result)).toBe(true);
  });

  it("should create a new dataset", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.datasets.create({
      name: "Test Dataset",
      description: "Test description",
      fileName: "test.csv",
      fileUrl: "https://example.com/test.csv",
      fileKey: "datasets/test.csv",
      rowCount: 10,
    });

    expect(result).toHaveProperty("id");
    expect(typeof result.id).toBe("number");
  });
});

describe("opticalData router", () => {
  it("should upload optical data records", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // First create a dataset
    const dataset = await caller.datasets.create({
      name: "Test Dataset for Data",
      description: "Test",
      fileName: "test.csv",
      fileUrl: "https://example.com/test.csv",
      fileKey: "datasets/test.csv",
      rowCount: 2,
    });

    // Upload optical data
    const result = await caller.opticalData.upload({
      datasetId: dataset.id,
      data: [
        {
          wavelength: "400",
          intensity: "0.5",
          transmittance: "0.8",
          reflectance: "0.2",
          absorbance: "0.1",
        },
        {
          wavelength: "500",
          intensity: "0.6",
          transmittance: "0.7",
          reflectance: "0.3",
          absorbance: "0.15",
        },
      ],
    });

    expect(result.success).toBe(true);
    expect(result.count).toBe(2);
  });

  it("should list optical data for a dataset", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create dataset and upload data
    const dataset = await caller.datasets.create({
      name: "Test Dataset for Listing",
      description: "Test",
      fileName: "test.csv",
      fileUrl: "https://example.com/test.csv",
      fileKey: "datasets/test.csv",
      rowCount: 1,
    });

    await caller.opticalData.upload({
      datasetId: dataset.id,
      data: [
        {
          wavelength: "600",
          intensity: "0.7",
        },
      ],
    });

    // List optical data
    const result = await caller.opticalData.list({
      datasetId: dataset.id,
      limit: 1000,
      offset: 0,
    });

    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("total");
    expect(Array.isArray(result.data)).toBe(true);
    expect(result.total).toBeGreaterThan(0);
  });
});

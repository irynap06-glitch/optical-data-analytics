import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Optical data analytics routers
  datasets: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getUserDatasets } = await import("./db");
      return getUserDatasets(ctx.user.id);
    }),
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const { getDatasetById } = await import("./db");
        return getDatasetById(input.id);
      }),
    create: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          description: z.string().optional(),
          fileName: z.string(),
          fileUrl: z.string(),
          fileKey: z.string(),
          rowCount: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { createDataset } = await import("./db");
        const datasetId = await createDataset({
          ...input,
          userId: ctx.user.id,
        });
        return { id: datasetId };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { deleteDataset } = await import("./db");
        await deleteDataset(input.id);
        return { success: true };
      }),
  }),

  opticalData: router({
    list: protectedProcedure
      .input(
        z.object({
          datasetId: z.number(),
          limit: z.number().default(1000),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        const { getOpticalDataByDatasetId, getOpticalDataCount } = await import("./db");
        const [data, total] = await Promise.all([
          getOpticalDataByDatasetId(input.datasetId, input.limit, input.offset),
          getOpticalDataCount(input.datasetId),
        ]);
        return { data, total };
      }),
    upload: protectedProcedure
      .input(
        z.object({
          datasetId: z.number(),
          data: z.array(
            z.object({
              wavelength: z.string().optional(),
              intensity: z.string().optional(),
              transmittance: z.string().optional(),
              reflectance: z.string().optional(),
              absorbance: z.string().optional(),
              timestamp: z.string().optional(),
              metadata: z.string().optional(),
            })
          ),
        })
      )
      .mutation(async ({ input }) => {
        const { insertOpticalData } = await import("./db");
        const records = input.data.map((row) => ({
          datasetId: input.datasetId,
          ...row,
        }));
        await insertOpticalData(records);
        return { success: true, count: records.length };
      }),
  }),

  github: router({
    getUserInfo: publicProcedure.query(async () => {
      // This demonstrates GitHub CLI integration
      const { exec } = await import("child_process");
      const { promisify } = await import("util");
      const execAsync = promisify(exec);
      
      try {
        const { stdout } = await execAsync("gh api user");
        return JSON.parse(stdout);
      } catch (error) {
        throw new Error("Failed to fetch GitHub user info");
      }
    }),
    getRepos: publicProcedure.query(async () => {
      const { exec } = await import("child_process");
      const { promisify } = await import("util");
      const execAsync = promisify(exec);
      
      try {
        const { stdout } = await execAsync("gh repo list --json name,description,url,createdAt,updatedAt,stargazerCount,forkCount --limit 20");
        return JSON.parse(stdout);
      } catch (error) {
        return [];
      }
    }),
  }),
});

export type AppRouter = typeof appRouter;

import { z } from "zod";

const metric = z.union([z.number().finite().min(0).max(1e10), z.literal("na"), z.null()]);
const values = z.record(z.string().max(40), metric);
const campaign = z.object({ id: z.string().max(60), name: z.string().trim().max(200), sub: z.string().max(200), kind: z.string().max(100), notes: z.string().max(2000), values });
export const reportDataSchema = z.object({
  showComparison: z.boolean().default(true),
  sections: z.record(z.string().max(40), z.object({ values, notes: z.string().max(4000) })),
  metaCampaigns: z.array(campaign).max(100),
  googleCampaigns: z.array(campaign).max(100),
});

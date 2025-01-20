import zod from "zod";
import { arraySchema, nonFalsySchema, objectSchema } from "~/utils/zodSchema";

export const telecomSummaryDownloadSchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
  telecom_date: arraySchema,
  telecom_type: zod.string().and(nonFalsySchema),
  telecom_status: zod.string().and(nonFalsySchema),
});

import { z } from "zod";
import { cmsType } from "../constants";

const CmsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Title is required" })
    .min(3, { message: "Title must be at least 3 characters" })
    .max(100, { message: "Title must be at most 100 characters long" }),
  type: z
    .number({ required_error: "CMS type is required" })
    .default(cmsType.priceList),
  media: z.union([
    z
      .string({
        required_error: "PDF is required",
      })
      .url("PDF link must be a valid URL"),
    z.instanceof(File),
  ]),
  cmsId: z.string().optional(),
});

export { CmsSchema };

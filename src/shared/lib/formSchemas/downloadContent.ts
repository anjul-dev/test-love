import { z } from "zod";

const DownloadContentSchema = z.object({
  productType: z.string({
    required_error: "Product type is required",
  }),
  productCategory: z.string({
    required_error: "Product category is required",
  }),
  contentType: z.string({
    required_error: "Content type is required",
  }),
  media: z.union([
    z
      .string({
        required_error: "PDF is required",
      })
      .url("PDF link must be a valid URL"),
    z.instanceof(File),
  ]),
});

export { DownloadContentSchema };

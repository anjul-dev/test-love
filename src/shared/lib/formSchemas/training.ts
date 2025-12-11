import { z } from "zod";
import { URL_REGEX } from "../constants";

const baseFields = {
  title: z
    .string()
    .trim()
    .min(1, { message: "Title is required" })
    .min(3, { message: "Title must be at least 3 characters" })
    .max(100, { message: "Title must be at most 100 characters long" }),
  productType: z.string({
    required_error: "Product type is required",
  }),
  productCategory: z.string({
    required_error: "Product category is required",
  }),
  sortingIndex: z
    .string({ required_error: "Position is required" })
    .trim()
    .min(1, { message: "Position is required" })
    .max(100, "Model number must be less than or equal to 100 characters"),
  sortingDate: z.preprocess(
    (val) => (val ? new Date(val as string) : undefined),
    z.date({ required_error: "Sorting date is required" }),
  ),
  userType: z
    .array(z.number(), {
      required_error: "User type is required",
    })
    .refine((val) => val.length, {
      message: "User type is required",
    }),
  category: z.string({
    required_error: "Explore category is required",
  }),
  type: z
    .string({ required_error: "Explore type is required" })
    .refine((val) => val === "Video" || val === "PDF", {
      message: "Explore type must be either 'Video' or 'PDF'",
    }),
      thumbnail: z.union([z.string(), z.instanceof(File)]).optional(),
};

const VideoSchema = z.object({
  type: z.literal("Video"),
  media: z
    .string({ required_error: "Video link is required" })
    .trim()
    .min(1, "Video link is required")
    .regex(URL_REGEX, {
      message: "Video link must be a valid URL",
    }),
});

const PdfSchema = z.object({
  type: z.literal("PDF"),
  media: z.union([
    z.string({ required_error: "PDF is required" }).min(1, "PDF is required"),
    z.instanceof(File),
  ]),
});

const DiscriminatedSchema = z.discriminatedUnion("type", [
  VideoSchema,
  PdfSchema,
]);

const TrainingSchema = z.object(baseFields).and(DiscriminatedSchema);

export { TrainingSchema };

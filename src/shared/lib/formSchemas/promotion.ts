import { z } from "zod";
import { URL_REGEX } from "../constants";

const baseFields = {
  title: z
    .string()
    .trim()
    .min(1, { message: "Title is required" })
    .min(3, { message: "Title must be at least 3 characters" })
    .max(100, { message: "Title must be at most 100 characters long" }),
  promotionCategory: z.string({
    required_error: "Newsroom category is required",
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
  promotionType: z
    .string({ required_error: "Newsroom type is required" })
    .refine((val) => val === "Video" || val === "PDF" || val === "Image", {
      message: "Newsroom type must be either 'Video' or 'PDF'",
    }),
  thumbnail: z.union([z.string(), z.instanceof(File)]).optional(),
};

const VideoSchema = z.object({
  promotionType: z.literal("Video"),
  media: z
    .string({ required_error: "Video link is required" })
    .trim()
    .min(1, "Video link is required")
    .regex(URL_REGEX, {
      message: "Video link must be a valid URL",
    }),
});

const PdfSchema = z.object({
  promotionType: z.literal("PDF"),
  media: z.union([
    z.string({ required_error: "PDF is required" }).min(1, "PDF is required"),
    z.instanceof(File),
  ]),
});

const ImageSchema = z.object({
  promotionType: z.literal("Image"),
  media: z.union([
    z
      .string({ required_error: "Image is required" })
      .min(1, "Image is required"),
    z.instanceof(File),
  ]),
});
const DiscriminatedSchema = z.discriminatedUnion("promotionType", [
  VideoSchema,
  PdfSchema,
  ImageSchema,
]);

const PromotionSchema = z.object(baseFields).and(DiscriminatedSchema);

export { PromotionSchema };

import { z } from "zod";
import { URL_REGEX } from "../constants";

const baseFields = {
  title: z
    .string()
    .trim()
    .min(1, { message: "Product usage title is required" })
    .min(3, { message: "Product usage title must be at least 3 characters" })
    .max(100, {
      message: "Product usage title must be at most 100 characters long",
    }),
  productType: z.string({
    required_error: "Product type is required",
  }),
  productCategory: z.string({
    required_error: "Product category is required",
  }),
  mediaType: z
    .string({ required_error: "Product usage type is required" })
    .refine((val) => val === "Image" || val === "Video", {
      message: "Product usage type must be either 'Video' or 'Image'",
    }),
};

const VideoSchema = z.object({
  mediaType: z.literal("Video"),
  media: z
    .string({ required_error: "Video link is required" })
    .trim()
    .min(1, "Video link is required")
    .regex(URL_REGEX, {
      message: "Video link must be a valid URL",
    }),
});

const ImageSchema = z.object({
  mediaType: z.literal("Image"),
  media: z.union([
    z
      .string({ required_error: "Image is required" })
      .min(1, "Image is required"),
    z.instanceof(File),
  ]),
});

const DiscriminatedSchema = z.discriminatedUnion("mediaType", [
  VideoSchema,
  ImageSchema,
]);

const ProductUsageSchema = z.object(baseFields).and(DiscriminatedSchema);

export { ProductUsageSchema };

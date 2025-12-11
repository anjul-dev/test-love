import { z } from "zod";
import { URL_REGEX } from "../constants";

const SpecificationItemSchema = z.object({
  label: z
    .string()
    .min(1, "Key is required")
    .max(100, "Key must be less than or equal to 100 characters"),
  value: z
    .string()
    .min(1, "Value is required")
    .max(100, "Value must be less than or equal to 100 characters"),
});

const SpecificationSchema = z.object({
  id: z.number().optional(),
  label: z
    .string()
    .min(1, "Specification name is required")
    .max(
      100,
      "Specification name must be less than or equal to 100 characters",
    ),
  image: z.union([
    z
      .string({ required_error: "Image is required" })
      .url("Image link must be a valid URL"),
    z.instanceof(File),
  ]),
  list: z
    .array(SpecificationItemSchema)
    .min(1, "Specification item is required"),
});

const ProductSchema = z.object({
  modelNumber: z
    .string()
    .trim()
    .min(1, { message: "Model number is required" })
    .min(3, "Model number must be at least 3 characters")
    .max(100, "Model number must be less than or equal to 100 characters"),
  sortingIndex: z
    .string({ required_error: "Position is required" })
    .trim()
    .min(1, { message: "Position is required" })
    .max(100, "Model number must be less than or equal to 100 characters"),
  sortingDate: z.preprocess(
    (val) => (val ? new Date(val as string) : undefined),
    z.date({ required_error: "Sorting date is required" }),
  ),
  productType: z.string({
    required_error: "Product type is required",
  }),
  productCategory: z.string({
    required_error: "Product category is required",
  }),
  productSubCategory: z.string().optional(),
  price: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z
      .number({ invalid_type_error: "Price must be a number" })
      .nonnegative("Price must be greater than or equal to 0")
      .lte(500000, { message: "Price must be less than or equal to 5,00,000" })
      .optional(),
  ),
  extendWarrantyImage: z.union([z.string(), z.instanceof(File)]).optional(),
  promotionText: z.preprocess(
    (val) => (val ? val : undefined),
    z
      .string()
      .min(3, "Promotion text must be at least 3 characters")
      .max(100, "Promotion text must be less than or equal to 100 characters")
      .optional(),
  ),
  websiteLink: z.preprocess(
    (val) => (val ? val : undefined),
    z
      .string()
      .min(3, "Website link must be at least 3 characters")
      .refine((val) => URL_REGEX.test(val), {
        message: "Website link must be a valid URL",
      })
      .optional(),
  ),
  images: z
    .array(
      z.union([
        z.string().url("Each image must be a valid URL"),
        z.instanceof(File),
      ]),
      {
        required_error: "Image is required",
      },
    )
    .refine((val) => val.length > 0, {
      message: "Image is required",
    }),
  popularApplications: z
    .array(z.any(), {
      required_error: "Popular applications is required",
    })
    .default([]),
  description: z
    .string({ required_error: "Description is required" })
    .trim()
    .min(1, "Description is required")
    .min(3, "Description must be at least 3 characters"),
  specification: z
    .array(SpecificationSchema, {
      required_error: "Specification is required",
    })
    .min(1, "Specifications is required"),
  brochures: z.union([z.string(), z.instanceof(File)]).optional(),
  catalogs: z.union([z.string(), z.instanceof(File)]).optional(),
  manuals: z.union([z.string(), z.instanceof(File)]).optional(),
});

export { ProductSchema, SpecificationSchema };

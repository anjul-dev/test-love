import { z } from "zod";

const BannerSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Title is required" })
    .min(3, { message: "Title must be at least 3 characters" })
    .max(100, { message: "Title must be at most 100 characters long" }),
  userType: z
    .array(z.number(), {
      required_error: "User type is required",
    })
    .refine((val) => val.length, {
      message: "User type is required",
    }),
  screen: z
    .array(z.number(), {
      required_error: "Screen is required",
    })
    .refine((val) => val.length, {
      message: "Screen is required",
    }),
  image: z.union([
    z
      .string({ required_error: "Image is required" })
      .min(1, "Image is required"),
    z.instanceof(File),
  ]),
});

export { BannerSchema };

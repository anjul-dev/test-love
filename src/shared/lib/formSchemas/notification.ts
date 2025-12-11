import { z } from "zod";

const NotificationSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(1, { message: "Subject is required" })
    .min(3, "Subject must be at least 3 characters")
    .max(100, "Subject must be less than or equal to 100 characters"),
  region: z
    .array(z.string(),{
      required_error: "Region is required",
    }),
  area:z
    .array(z.string(), {
      required_error: "Area type is required",
    }),
  userType: z
    .array(z.number(), {
      required_error: "User type is required",
    })
    .refine((val) => val.length, {
      message: "User type is required",
    }),
  description: z
    .string({ required_error: "Description is required" })
    .trim()
    .min(1, "Description is required")
    .min(7, "Description must be at least 7 characters")
    .max(500, "Description must be less than or equal to 500 characters"),
});

export { NotificationSchema };

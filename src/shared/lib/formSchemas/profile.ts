import { EMAIL_REGEX, PASSWORD_REGEX } from "@/shared/lib/constants";
import { z } from "zod";

const UpdateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(100, { message: "Name must be at most 100 characters long" }),
  email: z
    .string()
    .trim()
    .min(1, { message: "Email is required" })
    .max(100, { message: "Email must be at most 100 characters long" })
    .regex(EMAIL_REGEX, { message: "Please enter a valid email" })
    .email({ message: "Please enter a valid email" }),
  profileImage: z
    .union([z.string().url().nullable(), z.instanceof(File), z.literal("")])
    .optional(),
});

const ChangePasswordSchema = z
  .object({
    oldPassword: z
      .string()
      .trim()
      .min(1, { message: "Current Password is required" })
      .min(8, { message: "Current Password must be at least 8 characters" })
      .max(16, { message: "Current Password must be atmost 16 characters" })
      .regex(PASSWORD_REGEX, {
        message:
          "Current Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one special character, and one number.",
      }),
    newPassword: z
      .string()
      .trim()
      .min(1, { message: "New Password is required" })
      .min(8, { message: "New Password must be at least 8 characters" })
      .max(16, { message: "New Password must be atmost 16 characters" })
      .regex(PASSWORD_REGEX, {
        message:
          "New Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one special character, and one number.",
      }),
    confirmPassword: z
      .string()
      .trim()
      .min(1, { message: "Confirm New Password is required" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "New Password and Confirm New Password do not match",
  });

export { UpdateProfileSchema, ChangePasswordSchema };

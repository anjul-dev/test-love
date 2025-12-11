import { EMAIL_REGEX, PASSWORD_REGEX } from "@/shared/lib/constants";
import { z } from "zod";

const LoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: "Email is required" })
    .max(100, { message: "Email must be at most 100 characters long" })
    .regex(EMAIL_REGEX, { message: "Please enter a valid email" })
    .email({ message: "Please enter a valid email" }),
  password: z
    .string()
    .trim()
    .min(1, { message: "Password is required" })
    .min(8, { message: "Password must be at least 8 characters" })
    .max(16, { message: "Password must be atmost 16 characters" })
    .regex(PASSWORD_REGEX, {
      message:
        "Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one special character, and one number.",
    }),
});

const ForgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, { message: "Email is required" })
    .max(100, { message: "Email must be at most 100 characters long" })
    .regex(EMAIL_REGEX, { message: "Please enter a valid email" })
    .email({ message: "Please enter a valid email" }),
});

const ResetPasswordSchema = z
  .object({
    password: z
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
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "New Password and Confirm New Password do not match",
  });

export { LoginSchema, ForgotPasswordSchema, ResetPasswordSchema };

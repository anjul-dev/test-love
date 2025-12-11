import { z } from "zod";
import { EMAIL_REGEX, PHONE_REGEX } from "../constants";

const ContactSchema = z.object({
  email1: z
    .string()
    .trim()
    .min(1, { message: "Marketing Email is required" })
    .max(100, {
      message: "Marketing Email must be at most 100 characters long",
    })
    .regex(EMAIL_REGEX, { message: "Please enter a valid  email" })
    .email({ message: "Please enter a valid email" }),
  email2: z
    .string()
    .trim()
    .min(1, { message: "Sales Email is required" })
    .max(100, { message: "Sales Email must be at most 100 characters long" })
    .regex(EMAIL_REGEX, { message: "Please enter a valid  email" })
    .email({ message: "Please enter a valid email" }),
  mobileNumber: z
    .string()
    .trim()
    .min(6, { message: "Contact no. must be at least 6 numbers" })
    .max(20, { message: "Contact no. must be at most 20 numbers" })
    .regex(PHONE_REGEX, { message: "Please enter a valid contact no." }),
});
export { ContactSchema };

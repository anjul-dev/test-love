import { z } from "zod";
import { COUNTRY_CODE_REGEX, EMAIL_REGEX } from "../constants";

const EmployeeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name must be less than or equal to 100 characters"),
  mobileNumber: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z
      .number({
        invalid_type_error: "Mob no. must be a number",
        required_error: "Mob no. is required",
      })
      .min(1000000000, { message: "Mob no. must be of 10 digits" }),
  ),
  countryCode: z
    .string()
    .min(1, "Country code is required")
    .regex(COUNTRY_CODE_REGEX, "Please enter a valid country code")
    .default("+91"),
  email: z
    .string()
    .trim()
    .min(1, { message: "Email is required" })
    .max(100, { message: "Email must be at most 100 characters long" })
    .regex(EMAIL_REGEX, { message: "Please enter a valid email" })
    .email({ message: "Please enter a valid email" }),
  designation: z.string({
    required_error: "Designation is required",
  }),
  profileImage: z.union([z.string(), z.instanceof(File)]).optional(),
});

export { EmployeeSchema };

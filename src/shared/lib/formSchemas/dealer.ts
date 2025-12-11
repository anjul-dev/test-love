import { z } from "zod";
import { COUNTRY_CODE_REGEX, EMAIL_REGEX, GST_REGEX } from "../constants";
import { getMinutesFromTime } from "../helperFunctions";

const DealerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name must be less than or equal to 100 characters"),
  dealershipName: z
    .string()
    .trim()
    .min(1, { message: "Dealership name is required" })
    .min(3, "Dealership name must be at least 3 characters")
    .max(100, "Dealership name must be less than or equal to 100 characters"),
  dealerCode: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z
      .number({
        invalid_type_error: "Dealer code must be a number",
      })
      .min(100, { message: "Dealer code must be atleast 3 digits" })
      .max(1000000, {
        message: "Dealer code must be less than or equal to 6 digits",
      })
      .optional(),
  ),
  countryCode: z
    .string()
    .min(1, "Country code is required")
    .regex(COUNTRY_CODE_REGEX, "Please enter a valid country code")
    .default("+91"),
  mobileNumber: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z
      .number({
        invalid_type_error: "Mob no. must be a number",
        required_error: "Mob no. is required",
      })
      .min(1000000000, { message: "Mob no. must be of 10 digits" }),
  ),
  email: z
    .string()
    .trim()
    .min(1, { message: "Email is required" })
    .max(100, { message: "Email must be at most 100 characters long" })
    .regex(EMAIL_REGEX, { message: "Please enter a valid email" })
    .email({ message: "Please enter a valid email" }),
  region: z.string({
    required_error: "Region is required",
  }),
  regionalManager: z.string({
    required_error: "Regional manager is required",
  }),
  areaOffice: z.string({
    required_error: "Area Office is required",
  }),
  areaManager: z.string({
    required_error: "Area manager is required",
  }),
  territoryInChargeSales: z.string({
    required_error: "Territory In-Charge Sales is required",
  }),
  territoryInChargeService: z.string({
    required_error: "Territory In-Charge Services is required",
  }),
  state: z.string({
    required_error: "State is required",
  }),
  latitude: z.string({
    required_error: "Please enter a valid address",
  }),
  longitude: z.string({
    required_error: "Longitude is required",
  }),
  city: z
    .string()
    .trim()
    .min(1, { message: "City / Village is required" })
    .min(3, "City / Village name must be at least 3 characters")
    .max(
      100,
      "City / Village name must be less than or equal to 100 characters",
    ),
  profileImage: z.union([z.string(), z.instanceof(File)]).optional(),
  clusterName: z.preprocess(
    (val) => (val ? val : undefined),
    z
      .string()
      .trim()
      .min(3, "Distributor Cluster name must be at least 3 characters")
      .max(
        100,
        "Distributor Cluster name must be less than or equal to 100 characters",
      )
      .optional(),
  ),
  pincode: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z
      .number({
        invalid_type_error: "Pincode must be a number",
        required_error: "Pincode is required",
      })
      .min(100000, { message: "Pincode must be of 6 digits" }),
  ),
  address1: z
    .string()
    .trim()
    .min(1, { message: "Address 1 is required" })
    .min(3, "Address 1 must be at least 3 characters"),
  address2: z.preprocess(
    (val) => (val ? val : undefined),
    z
      .string()
      .trim()
      .min(3, "Address 2 must be at least 3 characters")
      .optional(),
  ),
  gstNumber: z.preprocess(
    (val) => (val ? val : undefined),
    z.string().regex(GST_REGEX, "Please enter a valid GST number").optional(),
  ),
  serviceDays: z.array(z.string()).optional(),
  serviceHours: z
    .object({
      from: z.string().optional(),
      to: z.string().optional(),
    })
    .superRefine((val, ctx) => {
      const hasFrom = Boolean(val.from?.trim());
      const hasTo = Boolean(val.to?.trim());

      // Case 1: Only one is present
      if ((hasFrom && !hasTo) || (!hasFrom && hasTo)) {
        ctx.addIssue({
          path: ["to"],
          message: "Both From and To times must be provided.",
          code: z.ZodIssueCode.custom,
        });
        return;
      }

      // Case 2: both present but to <= from
      if (hasFrom && hasTo) {
        const fromMinutes = getMinutesFromTime(val.from!);
        const toMinutes = getMinutesFromTime(val.to!);

        if (toMinutes <= fromMinutes) {
          ctx.addIssue({
            path: ["to"],
            message: "Service To time must be greater than From time.",
            code: z.ZodIssueCode.custom,
          });
        }
      }
    })
    .optional(),
});

export { DealerSchema };

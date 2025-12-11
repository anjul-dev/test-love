import { z } from "zod";

const NotificationSchemaUser = z.object({
  subject: z.string().min(1, "Subject is required"),
  description: z.string().min(1, "Description is required"),
  userType: z.number({
    required_error: "Please select a user type",
    invalid_type_error: "Please select a user type",
  }),
});

export { NotificationSchemaUser };

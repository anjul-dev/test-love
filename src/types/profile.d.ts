import {
  UpdateProfileSchema,
  ChangePasswordSchema,
} from "@/shared/lib/formSchemas/profile";

type UpdateProfileFormValuesType = z.infer<typeof UpdateProfileSchema>;
type ChangePasswordFormValuesType = z.infer<typeof ChangePasswordSchema>;

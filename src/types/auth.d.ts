import {
  ForgotPasswordSchema,
  LoginSchema,
  ResetPasswordSchema,
} from "@/shared/lib/formSchemas/auth";

type LoginFormValuesType = z.infer<typeof LoginSchema>;
type ForgotPasswordFormValuesType = z.infer<typeof ForgotPasswordSchema>;
type ResetPasswordFormValuesType = z.infer<typeof ResetPasswordSchema>;

type UserLoginDetailsType = {
  _id: string;
  email: string;
  name: string;
  accessToken: string;
  tokenType: string;
  userType: "Admin" | "Employee";
  role: Permission[];
  designation?: string;
  profileImage: string;
};

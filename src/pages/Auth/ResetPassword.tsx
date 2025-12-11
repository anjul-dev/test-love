import { ResetPasswordFormValuesType } from "@/types/auth";
import InputField from "@/containers/fields/InputField";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/UI/Popover";
import { toast } from "@/shared/hooks/useToast";
import { ResetPasswordSchema } from "@/shared/lib/formSchemas/auth";
import { redirect } from "@/shared/lib/navigate";
import { ROUTES } from "@/shared/lib/routesConstants";
import { ResetPasswordMutationConfig } from "@/shared/services/mutations/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff, Info } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import { LogoBig } from "@/shared/lib/images";
import { Button } from "@/shared/components/UI/Button";
import { showErrorToast } from "@/shared/lib/showToast";

/**
 * Render a reset password form with validation, token verification, and mutation handling.
 * @example
 * // Renders the form component
 * ResetPasswordForm()
 * // Displays the form for user interactions
 * @param {void} No parameters - This component utilizes hooks and methods for its operation.
 * @returns {JSX.Element} Returns a JSX Element for displaying the reset password form.
 * @description
 *   - Redirects to login page upon successful password reset.
 *   - Displays toast notifications for success and error messages.
 *   - Handles form submissions with async mutation logic.
 *   - Toggles password visibility for both password fields.
 */
const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const methods = useForm<ResetPasswordFormValuesType>({
    resolver: zodResolver(ResetPasswordSchema),
  });
  const { mutateAsync, isPending } = useMutation(ResetPasswordMutationConfig);

  const handleBackToLogin = () => {
    redirect(ROUTES.LOGIN);
  };

  /**
   * Handles the password reset process with the provided password and token
   * @example
   * sync({ password: "newPassword123" })
   * Displays a success toast and redirects to the login page if successful
   * @param {ResetPasswordFormValuesType} {password} - New password for resetting the account.
   * @returns {void} No explicit return value; performs UI updates like toasts and redirects.
   * @description
   *   - Retrieves the token from the URL search parameters and checks for its existence.
   *   - Utilizes an asynchronous mutation function to update the password on the server.
   *   - Resets the form methods and shows a toast message with the response message.
   */
  const onSubmit = async ({ password }: ResetPasswordFormValuesType) => {
    try {
      const token = searchParams.get("token");
      if (!token)
        return toast({ title: "Token not found", variant: "destructive" });
      const reqbody = { password, token };
      const res = await mutateAsync(reqbody);
      methods.reset();
      toast({
        title: res.message,
      });
      redirect(ROUTES.LOGIN);
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
      <div className="max-w-md w-full">
        <div className="flex justify-center mb-8">
          <img src={LogoBig} alt="honda" />
        </div>
        <div className="flex mb-2 mt-20">
          <h2 className="text-2xl font-semibold mb-8">Reset Password</h2>
        </div>

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium">
                Enter New Password <span className="text-admin-primary">*</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button type="button">
                      <Info className="inline-block size-4 ml-1 fill-black text-white cursor-pointer" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    side="right"
                    className="text-sm text-gray-800 font-medium w-full"
                  >
                    <p className="mb-2 text-base">Password Criteria:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Min. 8 characters</li>
                      <li>Max. 24 characters</li>
                      <li>Min. 1 uppercase letter (A, B, C...)</li>
                      <li>Min. 1 lowercase letter (a, b, c...)</li>
                      <li>Min. 1 number (1, 2, 3...)</li>
                      <li>Min. 1 special character (@, %, &, *, #...)</li>
                    </ul>
                  </PopoverContent>
                </Popover>
              </label>
              <div className="relative">
                <InputField
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter New Password"
                  fieldCss="pr-10"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="size-5 text-gray-500" />
                  ) : (
                    <Eye className="size-5 text-gray-500" />
                  )}
                </button>
              </div>
              {methods.formState.errors?.password && (
                <p className="text-sm text-red-500">
                  {methods.formState.errors.password.message}
                </p>
              )}
            </div>
            <div className="space-y-2 relative">
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium"
              >
                Confirm New Password
                <span className="text-admin-primary">*</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button type="button">
                      <Info className="inline-block size-4 ml-1 fill-black text-white cursor-pointer" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    side="right"
                    className="text-sm text-gray-800 font-medium w-full"
                  >
                    <p className="mb-2 text-base">Password Criteria:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Min. 8 characters</li>
                      <li>Max. 24 characters</li>
                      <li>Min. 1 uppercase letter (A, B, C...)</li>
                      <li>Min. 1 lowercase letter (a, b, c...)</li>
                      <li>Min. 1 number (1, 2, 3...)</li>
                      <li>Min. 1 special character (@, %, &, *, #...)</li>
                    </ul>
                  </PopoverContent>
                </Popover>
              </label>
              <div className="relative">
                <InputField
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm New Password"
                  fieldCss="pr-10"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="size-5 text-gray-500" />
                  ) : (
                    <Eye className="size-5 text-gray-500" />
                  )}
                </button>
              </div>
              {methods.formState.errors?.confirmPassword && (
                <p className="text-sm text-red-500">
                  {methods.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              disabled={isPending}
              className="w-full bg-admin-primary text-white hover:bg-admin-primary/90 py-6"
            >
              Reset Password
            </Button>
            <div className="text-center">
              <button
                type="button"
                onClick={handleBackToLogin}
                className="text-sm font-semibold text-600 hover:text-black"
              >
                Back to Login
              </button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
};
export default ResetPassword;

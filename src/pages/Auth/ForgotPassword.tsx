import { useState } from "react";
import { Button } from "@/shared/components/UI/Button";
import { useToast } from "@/shared/hooks/useToast";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ForgotPasswordSchema } from "@/shared/lib/formSchemas/auth";
import { ForgotPasswordFormValuesType } from "@/types/auth";
import InputField from "@/containers/fields/InputField";
import { LogoBig, Success } from "@/shared/lib/images";
import { ForgotPasswordMutationConfig } from "@/shared/services/mutations/auth";
import { ROUTES } from "@/shared/lib/routesConstants";
import { redirect } from "@/shared/lib/navigate";
import { showErrorToast } from "@/shared/lib/showToast";

/**
 * Renders the Forgot Password page component.
 * @example
 * ForgotPasswordPage()
 * <ForgotPasswordPage />
 * @param {Object} props - React component props.
 * @returns {JSX.Element} JSX code that represents the forgot password form.
 * @description
 *   - Utilizes `useToast` for displaying notification messages.
 *   - Employs `useForm` for form handling, with schema validation using `zodResolver`.
 *   - Utilizes `useMutation` to handle the forgot password API call.
 *   - Manages UI state to toggle between form submission and confirmation display.
 */
const ForgotPassword = () => {
  const { toast } = useToast();
  const methods = useForm<ForgotPasswordFormValuesType>({
    resolver: zodResolver(ForgotPasswordSchema),
  });
  const { mutateAsync, isPending } = useMutation(ForgotPasswordMutationConfig);
  const [linkSent, setLinkSent] = useState(false);

  /**
   * Sends a password reset link to a user by transforming the email to lowercase.
   * @example
   * sync({ email: "User@Example.com", ... })
   * // Successfully sends a reset link and sets linkSent to true.
   * @param {ForgotPasswordFormValues} data - Object containing form values including an email address.
   * @returns {void} No return value.
   * @description
   *   - Converts the email to lowercase before invoking the async mutation.
   *   - Displays a toast notification upon successful reset link sending.
   *   - Handles errors by displaying an error toast.
   */
  const onSubmit = async (data: ForgotPasswordFormValuesType) => {
    try {
      const updatedData = {
        ...data,
        email: data.email.toLowerCase(),
      };

      await mutateAsync(updatedData);
      setLinkSent(true);
      toast({
        title: "Reset password link has been sent successfully.",
      });
    } catch (error) {
      showErrorToast(error);
    }
  };

  const handleBackToLogin = () => {
    redirect(ROUTES.LOGIN);
  };

  return (
    <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <img src={LogoBig} alt="honda" />
        </div>
        {linkSent ? (
          <h4 className="text-[24px] leading-[32px] font-semibold text-center mt-20">
            Password Reset Link
          </h4>
        ) : (
          <h2 className="text-[24px] leading-[32px] font-bold mb-10 mt-20">
            Forgot Password
          </h2>
        )}
        <FormProvider {...methods}>
          <form
            onSubmit={methods.handleSubmit(onSubmit)}
            className="space-y-20"
          >
            {linkSent ? (
              <>
                <img
                  src={Success}
                  alt="Success"
                  className="w-25 h-25 m-auto mt-10"
                />
                <p className="text-gray-600 text-base mb-4 text-center">
                  A password reset link has been sent on the Email
                  <br />
                  <span className="font-medium text-black">
                    {methods.getValues("email")}
                  </span>
                </p>
              </>
            ) : (
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium">
                  Email <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  type="text"
                  placeholder="Enter Email"
                  name="email"
                  fieldCss="pr-10 h-14"
                />
                {methods.formState.errors?.email && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.email.message}
                  </p>
                )}
              </div>
            )}
            <div>
              <Button
                type="submit"
                disabled={isPending}
                className="w-full bg-admin-primary text-white hover:bg-admin-primary/90 py-6"
              >
                {linkSent
                  ? "Resend Reset Password Link"
                  : "Sent Password Reset Link"}
              </Button>
              <div className="text-center mt-5">
                <button
                  type="button"
                  onClick={handleBackToLogin}
                  className="text-sm font-semibold text-600 hover:text-black"
                >
                  Back to Login
                </button>
              </div>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
};

export default ForgotPassword;

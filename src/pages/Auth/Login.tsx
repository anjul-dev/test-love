import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/shared/components/UI/Button";
import { Eye, EyeOff } from "lucide-react";
import InputField from "@/containers/fields/InputField";
import { LoginFormValuesType } from "@/types/auth";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginSchema } from "@/shared/lib/formSchemas/auth";
import { useMutation } from "@tanstack/react-query";
import { LoginMutationConfig } from "@/shared/services/mutations/auth";
import { useToast } from "@/shared/hooks/useToast";
import { ROUTES } from "@/shared/lib/routesConstants";
import { login } from "@/shared/lib/auth";
import { LogoBig } from "@/shared/lib/images";
import { showErrorToast } from "@/shared/lib/showToast";

/**
 * Displays the login form for Honda India Power Products with form submission handling.
 * @example
 * onSubmit({ email: "user@example.com", password: "securepassword" })
 * Login action performed with result announcement toast.
 * @param {LoginFormValues} data - Contains email and password fields for login.
 * @returns {ReactElement} Returns the login form component.
 * @description
 *   - Converts the email address to lowercase before submitting.
 *   - Uses toast notifications to show success or error messages.
 *   - Toggles password visibility on button click.
 */
const Login = () => {
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const methods = useForm<LoginFormValuesType>({
    resolver: zodResolver(LoginSchema),
  });
  const { mutateAsync, isPending } = useMutation(LoginMutationConfig);

  /**
   * Synchronizes login data by mutating and processing the login form input.
   * @example
   * sync({ email: "Test@Email.Com", password: "password123" })
   * Displays toast with success message and logs admin response.
   * @param {LoginFormValues} data - The login form values containing email and password.
   * @returns {void} Executes login and toast display operations.
   * @description
   *   - Converts email to lowercase before processing.
   *   - Handles asynchronous mutation with error catching.
   *   - Utilizes toast notifications for feedback.
   */
  const onSubmit = async (data: LoginFormValuesType) => {
    try {
      const updatedData = {
        ...data,
        email: data.email.toLowerCase(),
      };

      const res = await mutateAsync(updatedData);
      toast({ title: res.message });
      login(res.data);
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
      <div className="w-full max-w-[29rem]">
        <div className="flex justify-center mb-8">
          <img className="max-w-[300px]" src={LogoBig} alt="honda" />
        </div>
        <div className="flex">
          <h2 className="text-[32px] leading-[40px] font-bold text-center mb-10">
            Welcome to Honda India Power Products!
          </h2>
        </div>
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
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
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium">
                Password <span className="text-admin-primary">*</span>
              </label>
              <div className="relative">
                <InputField
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter Password"
                  fieldCss="pr-10 h-14"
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
              <div className="flex justify-end">
                <Link
                  to={ROUTES.FORGOT_PASSWORD}
                  className="text-sm text-admin-primary hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full py-6 h-14"
              disabled={isPending}
            >
              Log In
            </Button>
          </form>
        </FormProvider>
      </div>
    </div>
  );
};

export default Login;

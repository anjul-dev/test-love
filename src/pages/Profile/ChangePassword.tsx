import { Button } from "@/shared/components/UI/Button";
import { toast } from "@/shared/hooks/useToast";
import { useMutation } from "@tanstack/react-query";
import { FormProvider, useForm } from "react-hook-form";
import InputField from "@/containers/fields/InputField";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChangePasswordFormValues,
  UpdateProfileFormValues,
} from "@/types/profile";
import { ChangePasswordSchema } from "@/shared/lib/formSchemas/profile";
import { ChangePasswordMutationConfig } from "@/shared/services/mutations/profile";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { ROUTES } from "@/shared/lib/routesConstants";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Eye, EyeOff, Info } from "lucide-react";
import { logout } from "@/shared/lib/auth";
import { redirect } from "@/shared/lib/navigate";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/UI/Popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/UI/AlertDialog";
import { showErrorToast } from "@/shared/lib/showToast";

/**
 * Renders a form for changing user password and handles its submission.
 * @example
 * ChangePasswordFunction()
 * Returns form structure for changing password with validation and UI logic.
 * @param {object} UpdateProfileFormValues - Contains oldPassword and newPassword fields for submitting the form.
 * @returns {JSX.Element} A JSX element containing the form with appropriate UI components, inputs, and logic.
 * @description
 *   - Utilizes `useMutation` hook to handle password change operation asynchronously.
 *   - Uses `useForm` hook with Zod schema validation for form data handling and validation.
 *   - Manages visibility states for password fields to toggle between showing and hiding input characters.
 *   - Displays a toast notification based on the success or failure of the password change operation.
 */
const ChangePassword = () => {
  const { mutateAsync, isPending } = useMutation(ChangePasswordMutationConfig);
  const methods = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(ChangePasswordSchema),
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  /**
   * Updates the user's password and logs the user out.
   * @example
   * sync({ oldPassword: 'oldpass123', newPassword: 'newpass123' })
   * No return value; performs side effects only.
   * @param {UpdateProfileFormValues} {oldPassword, newPassword} - Contains the user's old password and the new password to be set.
   * @returns {void} No return value; performs side effects only.
   * @description
   *   - Resets form methods after successfully updating the password.
   *   - Triggers a logout after the password update.
   *   - Displays a toast message to inform the user of the result.
   *   - Handles and displays an error toast in case of a failure.
   */
  const onSubmit = async ({
    oldPassword,
    newPassword,
  }: UpdateProfileFormValues) => {
    try {
      const reqbody = {
        oldPassword,
        newPassword,
      };
      const res = await mutateAsync(reqbody);
      methods.reset();
      logout();
      toast({
        title: res.message,
      });
    } catch (error) {
      showErrorToast(error);
    }
  };

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={ROUTES.MY_PROFILE}>My Profile</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Change Password
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white p-8 rounded-lg">
            <div className="rounded-lg bg-white space-y-6">
              <div className="flex justify-between items-center ">
                <h1 className="text-xl font-semibold">Change Password</h1>
              </div>
              <div className="space-y-2 md:w-1/2">
                <label
                  htmlFor="oldPassword"
                  className="block text-sm font-medium"
                >
                  Current Password <span className="text-admin-primary">*</span>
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
                    type={showCurrentPassword ? "text" : "password"}
                    name="oldPassword"
                    placeholder="Enter Current Password"
                    fieldCss="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="size-5 text-gray-500" />
                    ) : (
                      <Eye className="size-5 text-gray-500" />
                    )}
                  </button>
                </div>
                {methods.formState.errors?.oldPassword && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.oldPassword.message}
                  </p>
                )}
              </div>
              <div className="space-y-2  md:w-1/2">
                <label
                  htmlFor="newPassword"
                  className="block text-sm font-medium"
                >
                  New Password <span className="text-admin-primary">*</span>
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
                    type={showNewPassword ? "text" : "password"}
                    name="newPassword"
                    placeholder="Enter New Password"
                    fieldCss="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    {showNewPassword ? (
                      <EyeOff className="size-5 text-gray-500" />
                    ) : (
                      <Eye className="size-5 text-gray-500" />
                    )}
                  </button>
                </div>
                {methods.formState.errors?.newPassword && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.newPassword.message}
                  </p>
                )}
              </div>
              <div className="space-y-2  md:w-1/2">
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
                    placeholder="Enter Confirm New Password"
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
            </div>
          </div>
          <div className="flex justify-end gap-3 p-6 bg-white rounded-md shadow-sm my-[20px]">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="bg-[#f4f4f8] border border-red-500 text-red-500 font-semibold px-8 py-3"
                >
                  Cancel
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Are you sure you want to cancel the process?
                  </AlertDialogTitle>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogAction
                    onClick={() => redirect(ROUTES.MY_PROFILE)}
                  >
                    Yes
                  </AlertDialogAction>
                  <AlertDialogCancel>No</AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-3"
            >
              Update
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default ChangePassword;

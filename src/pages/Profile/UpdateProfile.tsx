import { Button } from "@/shared/components/UI/Button";
import { toast } from "@/shared/hooks/useToast";
import { ProfileQueryConfig } from "@/shared/services/queries/user";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Avatar as UserAvatar } from "@/shared/lib/images";
import { FormProvider, useForm } from "react-hook-form";
import InputField from "@/containers/fields/InputField";
import { zodResolver } from "@hookform/resolvers/zod";
import { UpdateProfileFormValuesType } from "@/types/profile";
import { UpdateProfileSchema } from "@/shared/lib/formSchemas/profile";
import { UpdateProfileMutationConfig } from "@/shared/services/mutations/profile";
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
import { redirect } from "@/shared/lib/navigate";
import ImageUploader from "@/containers/fields/ImageUploader.tsx";
import { Avatar, AvatarImage } from "@/shared/components/UI/Avatar";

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
import useSingleFileUpload from "@/shared/hooks/useSingleFileUpload";
import { showErrorToast } from "@/shared/lib/showToast";

/**
 * Handles the profile update process, including form submission and state management.
 * @example
 * onSubmit({ name: 'John Doe', profileImage: fileInstance })
 * Redirects to the MY_PROFILE route and shows a success toast message.
 * @param {UpdateProfileFormValuesType} {name, profileImage} - The name and profile image to be updated.
 * @returns {void} No value is returned; handles UI side effects such as redirection and error messages.
 * @description
 *   - Uses async form submission to handle profile updates.
 *   - Uploads profile images if provided as a file instance.
 *   - Resets form fields based on fetched user profile data.
 */
const UpdateProfile = () => {
  const uploadSingleFile = useSingleFileUpload();
  const { error, data: userProfileData } = useQuery(ProfileQueryConfig);

  const methods = useForm<UpdateProfileFormValuesType>({
    resolver: zodResolver(UpdateProfileSchema),
  });

  const { mutateAsync } = useMutation(UpdateProfileMutationConfig);
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Updates the user profile with the provided name and profile image.
   * @example
   * updateProfile({ name: "John Doe", profileImage: someFile })
   * // Returns when the profile update request is complete
   * @param {Object} UpdateProfileFormValuesType - Contains the new profile values.
   * @param {string} UpdateProfileFormValuesType.name - The new name for the profile.
   * @param {File|string} UpdateProfileFormValuesType.profileImage - The new profile image; can be a File or URL string.
   * @returns {Promise<void>} Resolves when the profile has been updated and the user is redirected.
   * @description
   *   - Converts the profile image to a URL if it is a File.
   *   - Shows a loading state while the update process is ongoing.
   *   - Displays a toast notification with the response message upon completion.
   *   - Handles and displays errors that occur during the profile update process.
   */
  const onSubmit = async ({
    name,
    profileImage,
  }: UpdateProfileFormValuesType) => {
    try {
      setSubmittingForm(true);
      if (profileImage instanceof File)
        profileImage = await uploadSingleFile(profileImage);

      const reqbody = {
        name,
        profileImage,
      };
      const res = await mutateAsync(reqbody);
      redirect(ROUTES.MY_PROFILE);
      toast({
        title: res.message,
      });
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  useEffect(() => {
    if (userProfileData) {
      methods.reset({
        name: userProfileData.name || "",
        email: userProfileData.email || "",
        profileImage: userProfileData.profileImage || "",
      });
    }
  }, [userProfileData, methods.reset]);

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
              Edit Profile
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
          <div className="bg-white p-8 rounded-lg">
            <div className="rounded-lg bg-white">
              <div className="flex justify-between items-center ">
                <h1 className="text-xl font-semibold">Edit Profile Details</h1>
              </div>
              <div className="flex gap-6 mt-5">
                <div className="space-y-6">
                  <h1>Profile Image</h1>
                  <div className="rounded-md flex items-center ">
                    <Avatar className="size-[240px] max-w-full rounded-lg">
                      <AvatarImage
                        className="rounded-lg "
                        src={
                          methods.getValues("profileImage")
                            ? typeof methods.getValues("profileImage") ===
                              "string"
                              ? methods.getValues("profileImage")
                              : URL.createObjectURL(
                                  methods.getValues("profileImage"),
                                )
                            : UserAvatar
                        }
                        alt="User"
                      />
                    </Avatar>
                  </div>
                  <ImageUploader name="profileImage" isCropper maxSizeInMB={5}>
                    {(handleAddImage) => (
                      <>
                        {methods.formState.errors?.profileImage && (
                          <p className="text-sm text-red-500">
                            {methods.formState.errors.profileImage.message}
                          </p>
                        )}
                        <h1
                          className="font-bold bg-primary text-white py-2 text-center  cursor-pointer w-[40%] rounded-sm"
                          onClick={handleAddImage}
                        >
                          Change
                        </h1>
                      </>
                    )}
                  </ImageUploader>
                </div>
                <div className="w-full mt-10 space-y-6">
                  <div className="space-y-2 md:w-1/2">
                    <label htmlFor="name" className="block text-sm font-medium">
                      Name <span className="text-admin-primary">*</span>
                    </label>
                    <InputField
                      type="text"
                      placeholder="Enter name"
                      name="name"
                    />
                    {methods.formState.errors?.name && (
                      <p className="text-sm text-red-500">
                        {methods.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 md:w-1/2">
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium"
                    >
                      Email <span className="text-admin-primary">*</span>
                    </label>
                    <InputField
                      type="email"
                      placeholder="Enter Email"
                      name="email"
                      disabled
                    />
                    {methods.formState.errors?.email && (
                      <p className="text-sm text-red-500">
                        {methods.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                </div>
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
              disabled={submittingForm}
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

export default UpdateProfile;

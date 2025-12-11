import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useToast } from "@/shared/hooks/useToast";
import { BannerSchema } from "@/shared/lib/formSchemas/banner";
import { useMutation, useQuery } from "@tanstack/react-query";
import { UpdateBannerMutationConfig } from "@/shared/services/mutations/banner";
import { ROUTES } from "@/shared/lib/routesConstants";
import InputField from "@/containers/fields/InputField";
import ImageUploader from "@/containers/fields/ImageUploader.tsx";
import { redirect } from "@/shared/lib/navigate";
import { Button } from "@/shared/components/UI/Button";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/UI/AlertDialog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/UI/BreadCrumb";
import { BannerFormValuesType } from "@/types/banner";
import {
  bannerScreenLabelAndValues,
  bannerUserTypesLabelAndValues,
} from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { BannerDetailsQueryConfig } from "@/shared/services/queries/banner";
import useSingleFileUpload from "@/shared/hooks/useSingleFileUpload";
import { showErrorToast } from "@/shared/lib/showToast";
import MobilePreview from "@/shared/components/Banner/MobilePreview";
import { BannerPlaceholder, Upload } from "@/shared/lib/images";
import { cn } from "@/shared/lib/helperFunctions";

/**
 * Provides functionalities for updating banner details and uploading files in a form.
 * @example
 * updateBannerPage()
 * Returns a wrapped JSX form component for updating banner details with user interactions.
 * @param {Object} { useParams, useToast, useSingleFileUpload, useForm, useQuery, useMutation, useState, useMemo, useEffect, redirect, showErrorToast } - Import React hooks and custom hooks for updating banner details, handling errors, mutations, file uploads, and form submissions.
 * @returns {JSX.Element} Returns a JSX element containing form and various components for editing already existing banner details.
 * @description
 *   - Utilizes a zodResolver for form validation against a predefined schema.
 *   - Manages the image preview and file uploading asynchronously, ensuring files are processed before submission.
 *   - Models state management for controlling form submissions and error displays.
 *   - Integrates visual alerts and breadcrumb navigation to enhance user experience during the edit process.
 */
const UpdateBanner = () => {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const uploadSingleFile = useSingleFileUpload();

  const methods = useForm<BannerFormValuesType>({
    resolver: zodResolver(BannerSchema),
  });
  const { error, data: bannerData } = useQuery(BannerDetailsQueryConfig(id));
  const { mutateAsync } = useMutation(UpdateBannerMutationConfig);
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Attempts to sync banner form data with server, handling image upload and redirect upon success.
   * @example
   * sync({
   *   image: new File(['foo'], "foo.txt", {
   *     type: "text/plain",
   *   }),
   *   bannerId: "123",
   *   otherData: "..."
   * })
   *
   * @param {BannerFormValuesType} data - The banner form data containing image and other related fields.
   * @returns {void} No return value; redirects upon successful sync or shows error toast on failure.
   * @description
   *   - Uploads the image if it's a File instance before sending data to the server.
   *   - Replaces default bannerId with the provided id before submission.
   *   - Displays a toast message with the server response's message.
   *   - Handles network or server errors by showing an error toast.
   */
  const onSubmit = async (data: BannerFormValuesType) => {
    try {
      setSubmittingForm(true);
      const updatedData = { ...data };

      if (updatedData.image instanceof File)
        updatedData.image = await uploadSingleFile(updatedData.image);
      updatedData.bannerId = id;
      const res = await mutateAsync(updatedData);
      if (res?.statusCode >= 400 && res?.statusCode < 500)
        throw new Error(res?.message);
      toast({ title: res?.message });
      redirect(`${ROUTES.BANNERS_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  const handleRemoveImage = () => {
    methods.setValue("image", "", { shouldValidate: true });
  };
  const updateUserTypeSelection = (
    name: "userType" | "screen",
    value: number,
  ) => {
    const currentValues = (methods.getValues(name) || []) as number[];

    const updatedData = currentValues?.includes(value)
      ? currentValues.filter((type) => type !== value) // remove if present
      : [...currentValues, value]; // add if not present
    methods.setValue(name, updatedData, { shouldValidate: true });
  };

  const previewImage = useMemo(() => {
    const image = methods.getValues("image");
    return image
      ? typeof methods.watch("image") === "string"
        ? (methods.watch("image") as string)
        : URL.createObjectURL(methods.watch("image") as File)
      : BannerPlaceholder;
  }, [methods.getValues("image")]);

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  useEffect(() => {
    if (bannerData) {
      methods.reset({
        ...bannerData,
      });
    }
  }, [bannerData, methods]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                to={{
                  pathname: ROUTES.BANNERS_MANAGEMENT,
                  search: location.search,
                }}
              >
                Banner Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Edit Banner
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white rounded-md   p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-8 ">
              <h2 className="text-xl font-semibold mb-6">Edit Banner</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="title" className="font-medium text-sm">
                    Title <span className="text-admin-primary">*</span>
                  </label>
                  <InputField
                    placeholder="Enter Title"
                    name="title"
                    fieldCss="border border-gray-300"
                  />
                  {methods.formState.errors?.title && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors.title.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="image" className="block text-sm font-medium">
                  Image <span className="text-admin-primary">*</span>
                  <p className="text-xs text-gray-500">
                    Note: Upload image of dimension 320px X 160px
                  </p>
                </label>
                <div className="flex gap-3 mt-2 flex-wrap">
                  <div className="flex flex-col items-start gap-2">
                    {methods.watch("image") ? (
                      <div
                        key="image"
                        className="border border-gray-300 rounded relative"
                        style={{ width: "320px", height: "160px" }}
                      >
                        <button
                          type="button"
                          className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                          onClick={handleRemoveImage}
                        >
                          <X size={16} className="text-red-600" />
                        </button>
                        <div className="size-full flex items-center justify-center">
                          <img
                            src={
                              (typeof methods.getValues("image") === "string"
                                ? methods.getValues("image")
                                : URL.createObjectURL(
                                    methods.getValues("image") as Blob,
                                  )) as string
                            }
                            alt="Preview"
                            className="size-full object-cover"
                          />
                        </div>
                      </div>
                    ) : (
                      <ImageUploader
                        name="image"
                        maxSizeInMB={5}
                        width={320}
                        height={160}
                        allowedTypes={[
                          "image/png",
                          "image/jpeg",
                          "image/jpg",
                          "image/gif",
                        ]}
                        accept=".png, .jpg, .jpeg, .gif"
                      >
                        {(handleAddImage) => (
                          <div
                            className={cn(
                              "border border-black p-4 rounded-xl hover:bg-gray-100 hover:shadow transition cursor-pointer flex items-center justify-center",
                              methods.formState.errors?.image
                                ? "border-red-600"
                                : "",
                            )}
                            style={{ width: "320px", height: "160px" }}
                            onClick={handleAddImage}
                          >
                            <Upload className="w-[50px] h-[37px]" />
                          </div>
                        )}
                      </ImageUploader>
                    )}
                  </div>
                </div>
                <div>
                  {methods.formState.errors?.image && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors.image.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="userType" className="block text-sm font-medium">
                  User Type <span className="text-admin-primary">*</span>
                </label>
                <div className="flex gap-6">
                  {bannerUserTypesLabelAndValues.map(({ label, value }) => (
                    <label
                      key={`user type ${value}`}
                      className="flex items-center select-none cursor-pointer gap-2"
                    >
                      <Checkbox
                        checked={methods
                          .watch("userType")
                          ?.includes(Number(value))}
                        onCheckedChange={() =>
                          updateUserTypeSelection("userType", Number(value))
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
                {methods.formState.errors?.userType && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.userType.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="screen" className="block text-sm font-medium">
                  Screen <span className="text-admin-primary">*</span>
                </label>
                <div className="flex gap-6">
                  {bannerScreenLabelAndValues.map(({ label, value }) => (
                    <label
                      key={`screen ${value}`}
                      className="flex items-center select-none cursor-pointer gap-2"
                    >
                      <Checkbox
                        checked={methods
                          .watch("screen")
                          ?.includes(Number(value))}
                        onCheckedChange={() =>
                          updateUserTypeSelection("screen", Number(value))
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
                {methods.formState.errors?.screen && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.screen.message}
                  </p>
                )}
              </div>
            </div>
            <div>
              <MobilePreview previewImage={previewImage} />
            </div>
          </div>
          <div className="flex justify-end gap-3 p-6 bg-white rounded-md shadow-sm my-[20px]">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="border-red-600 text-red-600 hover:text-red-600"
                >
                  Cancel
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    Are you sure you want to exit?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Any changes you've made so far will be lost.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogAction
                    onClick={() =>
                      redirect(`${ROUTES.BANNERS_MANAGEMENT}${location.search}`)
                    }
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
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-4"
            >
              Update
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default UpdateBanner;

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/UI/Select";
import { Calendar, X } from "lucide-react";
import { useToast } from "@/shared/hooks/useToast";
import { TrainingFormValuesType } from "@/types/training";
import { TrainingSchema } from "@/shared/lib/formSchemas/training";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AddTrainingMutationConfig } from "@/shared/services/mutations/training";
import { ROUTES } from "@/shared/lib/routesConstants";
import InputField from "@/containers/fields/InputField";
import {
  ProductCategoryQueryConfig,
  ProductTypesQueryConfig,
} from "@/shared/services/queries/product";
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
import useSingleFileUpload from "@/shared/hooks/useSingleFileUpload";
import { showErrorToast } from "@/shared/lib/showToast";
import {
  cn,
  getYoutubeThumbnail,
  normalizeUrl,
} from "@/shared/lib/helperFunctions";
import {
  bannerUserTypesLabelAndValues,
  employeeTypeNumberToName,
  productUsageTypeNumberToName,
  promotionTypeNumberToName,
  trainingCategoryLabelAndValues,
  trainingTypeNumberToName,
} from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { Upload } from "@/shared/lib/images";
import { ProductCategoryType, ProductsType } from "@/types/product";
import { getUserDesignation, getUserType } from "@/shared/lib/auth";
import { allowedBannerUserTypes, resourceLabel } from "../Promotions/AddPromotion";
import { Calendar as CalendarComponent } from "@/shared/components/UI/SingleDatePicker";
import useClickOutside from "@/shared/hooks/useOutsideClick";

/**
 * Handles training form submission and management of user input state.
 * @example
 * onSubmit(formData)
 * Redirects to training management page on successful submission.
 * @param {TrainingFormValuesType} data - The form data containing fields related to training attributes.
 * @returns {Promise<void>} Resolves when the submission process (including state updates and data mutations) is complete.
 * @description
 *   - Utilizes hooks like useForm and useMutation to handle form state and data submission.
 *   - Handles file uploads for media content and URL normalization for video links.
 *   - Provides feedback to users via toasts for successful submission or errors.
 */
const AddTraining = () => {
  const uploadSingleFile = useSingleFileUpload();
  const { toast } = useToast();
  const userType = getUserType();
  const userDesignation = getUserDesignation();
  const [selectedProductTypeId, setSelectedProductTypeId] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setShowCalendar(false));
  const methods = useForm<TrainingFormValuesType>({
    mode: "onChange",
    resolver: zodResolver(TrainingSchema),
  });
  const { mutateAsync } = useMutation(AddTrainingMutationConfig);

  const { error: productTypeError, data: productTypes } = useQuery<
    ProductsType[]
  >(ProductTypesQueryConfig);

  const { error: productCategoriesError, data: productCategories } = useQuery<
    ProductCategoryType[]
  >(ProductCategoryQueryConfig(selectedProductTypeId));
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Synchronizes training data with the server, handling file uploads and URL normalization.
   * @example
   * sync(trainingData)
   * Successfully updated training data
   * @param {TrainingFormValuesType} data - The training data to be synchronized.
   * @returns {void} No return value.
   * @description
   *   - Uploads a file if media is of type File, or normalizes the URL if media is a string.
   *   - Displays a toast with the message from the server response after successful mutation.
   *   - Navigates to the training management page upon complete synchronization.
   *   - Handles errors by displaying an error toast.
   */
  const onSubmit = async (data: TrainingFormValuesType) => {
    try {
      setSubmittingForm(true);

      const sortingDateString =
        data.sortingDate instanceof Date && !isNaN(data.sortingDate)
          ? `${data.sortingDate.getFullYear()}-${String(data.sortingDate.getMonth() + 1).padStart(2, "0")}-${String(data.sortingDate.getDate()).padStart(2, "0")}`
          : "";

      // Create new object with string date for backend
      const updatedData = {
        ...data,
        sortingDate: sortingDateString,
      };

      if (updatedData.media instanceof File) {
        updatedData.media = await uploadSingleFile(updatedData.media);
      } else {
        updatedData.media = updatedData.media
          ? normalizeUrl(updatedData.media)
          : "";
      }

       if (updatedData.thumbnail instanceof File) {
        updatedData.thumbnail = await uploadSingleFile(updatedData.thumbnail);
      }


      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      redirect(`${ROUTES.TRAINING_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  const updateUserTypeSelection = (name: "userType", value: number) => {
    const currentValues = methods.getValues(name) || [];

    const updatedData = currentValues?.includes(value)
      ? currentValues.filter((type: number) => type !== value) // remove if present
      : [...currentValues, value]; // add if not present
    methods.setValue(name, updatedData, { shouldValidate: true });
  };

  const handleProductTypeChange = (id: string) => {
    const productTypeName = productTypes?.find((type) => type._id === id)?.name;
    methods.setValue("productType", productTypeName, {
      shouldValidate: true,
    });
    setSelectedProductTypeId(id);
    methods.setValue("productCategory", undefined);
  };
  useEffect(() => {
    [productTypeError, productCategoriesError].forEach((err) => {
      if (err) showErrorToast(err);
    });
  }, [productTypeError, productCategoriesError]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.TRAINING_MANAGEMENT}${location.search}`}>
                Explore Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Add Explore
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white p-6 rounded-md shadow-sm space-y-8 ">
            <h2 className="text-lg font-semibold mb-6">Add Explore</h2>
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
              <div className="space-y-2">
                <label htmlFor="productType" className="font-medium text-sm">
                  Product Type <span className="text-admin-primary">*</span>
                </label>
                <Select onValueChange={handleProductTypeChange}>
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.productType &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Product Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {productTypes?.map(({ name, _id }) => (
                      <SelectItem key={_id} value={_id}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.productType && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.productType.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="productCategory"
                  className="font-medium text-sm"
                >
                  Product Category <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={(value) => {
                    methods.setValue("productCategory", value, {
                      shouldValidate: true,
                    });
                  }}
                  value={methods.getValues("productCategory") || ""}
                  disabled={!methods.watch("productType")}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.productCategory &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Product Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {productCategories?.map(({ name, _id }) => (
                      <SelectItem key={_id} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.productCategory && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.productCategory.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="category" className="font-medium text-sm">
                  Explore Category
                  <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={(value) => {
                    methods.setValue("category", value, {
                      shouldValidate: true,
                    });
                  }}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.category &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {trainingCategoryLabelAndValues?.map(({ label, value }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.category && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.category.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="userType" className="block text-sm font-medium">
                  User Type <span className="text-admin-primary">*</span>
                </label>
                <div className="flex gap-6">
                  {bannerUserTypesLabelAndValues.map(({ label, value }) =>
                    (userType && userType === employeeTypeNumberToName[1]) ||
                    (userDesignation &&
                      allowedBannerUserTypes[userDesignation]?.includes(
                        label,
                      )) ? (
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
                    ) : (
                      <></>
                    ),
                  )}
                </div>
                {methods.formState.errors?.userType && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.userType.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="type" className="font-medium text-sm">
                  Explore Type <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={(value) => {
                    methods.setValue("type", value, {
                      shouldValidate: true,
                    });
                    methods.setValue(
                      "media",
                      "",
                      methods.formState.errors.media
                        ? { shouldValidate: true }
                        : {},
                    );
                  }}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.type && "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(trainingTypeNumberToName)?.map(
                      (name: string) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.type && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.type.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              {methods.watch("type") ? (
                <label htmlFor="media" className="font-medium text-sm">
                  {methods.watch("type") === trainingTypeNumberToName[1]
                    ? "Upload PDF"
                    : "Video Link"}
                  &nbsp;
                  <span className="text-admin-primary">*</span>
                </label>
              ) : (
                <></>
              )}
              {methods.watch("type") === trainingTypeNumberToName[1] &&
                (methods.watch("media") ? (
                  <div
                    className="border border-gray-300 rounded p-4 relative mt-2"
                    style={{ width: "100px", height: "100px" }}
                  >
                    <span className="flex items-center justify-center h-full text-red-600 font-semibold">
                      PDF
                    </span>
                    <button
                      type="button"
                      className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                      onClick={() =>
                        methods.setValue("media", "", {
                          shouldValidate: true,
                        })
                      }
                    >
                      <X size={16} className="text-red-600" />
                    </button>
                  </div>
                ) : (
                  <ImageUploader
                    name="media"
                    accept=".pdf"
                    allowedTypes={["application/pdf"]}
                    maxSizeInMB={35}
                  >
                    {(handleAddImage) => (
                      <div
                        className={cn(
                          "border border-black p-4 rounded-xl hover:bg-gray-100 hover:shadow transition cursor-pointer flex items-center justify-center",
                          methods.formState.errors?.media
                            ? "border-red-600"
                            : "",
                        )}
                        style={{ width: "100px", height: "100px" }}
                        onClick={handleAddImage}
                      >
                        <Upload className="w-[50px] h-[37px]" />
                      </div>
                    )}
                  </ImageUploader>
                ))}
              {methods.watch("type") === trainingTypeNumberToName[2] ? (
                <InputField
                  placeholder="Enter Video Link"
                  name="media"
                  fieldCss="w-[50%]"
                />
              ) : (
                <></>
              )}
              {methods.formState.errors?.media && (
                <p className="text-sm text-red-500">
                  {methods.formState.errors.media.message}
                </p>
              )}
              {methods.watch("type") === productUsageTypeNumberToName[2] ? (
                <div className="space-y-2">
                  <label htmlFor="media" className="font-medium text-sm">
                    Link Preview : &nbsp;
                  </label>
                  <img
                    src={getYoutubeThumbnail(methods.watch("media"))}
                    alt={methods.getValues("media")}
                    className="size-20 rounded-lg object-cover mb-2 border border-border"
                  />
                </div>
              ) : (
                <></>
              )}
            </div>
              <div className="space-y-2">
                {methods.watch("type") ===
                  promotionTypeNumberToName[1] && (
                  <>
                    <label htmlFor="media" className="font-medium text-sm">
                      {resourceLabel[methods.getValues("type")]}{" "}
                      Thumbnail &nbsp;
                    </label>
                    {methods.watch("thumbnail") ? (
                      <div
                        className="border border-gray-300 rounded relative"
                        style={{ width: "100px", height: "100px" }}
                      >
                        <button
                          type="button"
                          className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                          onClick={() =>
                            methods.setValue("thumbnail", "", {
                              shouldValidate: true,
                            })
                          }
                        >
                          <X size={16} className="text-red-600" />
                        </button>
                        <div className="size-full flex items-center justify-center">
                          <img
                            src={URL.createObjectURL(
                              methods.getValues("thumbnail"),
                            )}
                            alt="Preview"
                            className="size-full"
                          />
                        </div>
                      </div>
                    ) : (
                      <ImageUploader
                        name="thumbnail"
                        maxSizeInMB={5}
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
                              methods.formState.errors?.thumbnail
                                ? "border-red-600"
                                : "",
                            )}
                            style={{ width: "100px", height: "100px" }}
                            onClick={handleAddImage}
                          >
                            <Upload className="w-[50px] h-[37px]" />
                          </div>
                        )}
                      </ImageUploader>
                    )}
                  </>
                )}
              </div>
             <div>
              <h2 className="text-lg font-semibold mb-6">Sorting Sequence</h2>
              <div className="flex w-full justify-between gap-6">
                <div className="space-y-2 w-[50%]">
                  <label
                    htmlFor="sortingDate"
                    className="block text-sm font-medium"
                  >
                    Sorting Date <span className="text-admin-primary">*</span>
                  </label>
                  <div className="relative">
                    <div
                      className="flex items-center border rounded-md px-4 py-3 bg-gray-100 cursor-pointer"
                      onClick={() => setShowCalendar((prev) => !prev)}
                    >
                      <span className="flex-1 text-gray-700">
                        {methods.getValues("sortingDate") instanceof Date &&
                        !isNaN(methods.getValues("sortingDate"))
                          ? methods
                              .getValues("sortingDate")
                              .toLocaleDateString()
                          : "Select Sorting Date"}
                      </span>
                      <Calendar className="text-gray-500 text-xl ml-2" />
                    </div>
                    {showCalendar && (
                      <div
                        className="border rounded-md p-2 w-[350px] absolute top-full mt-1 left-0 z-50 shadow-lg bg-white rounded"
                        ref={ref}
                      >
                        <CalendarComponent
                          mode="single"
                          selected={
                            methods.getValues("sortingDate") instanceof Date
                              ? methods.getValues("sortingDate")
                              : undefined
                          }
                          onSelect={(date) => {
                            // Set Date object directly, no conversions here
                            methods.setValue("sortingDate", date ?? undefined, {
                              shouldValidate: true,
                            });
                            setShowCalendar(false);
                          }}
                          fromDate={new Date(2023, 0, 1)}
                          // toDate={new Date()}
                          captionLayout="buttons"
                          className="bg-white shadow-sm pointer-events-auto"
                        />
                      </div>
                    )}
                  </div>
                  {methods.formState.errors?.sortingDate && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors.sortingDate.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2 w-[50%]">
                  <label
                    htmlFor="sortingIndex"
                    className="block text-sm font-medium"
                  >
                    Sorting Position{" "}
                    <span className="text-admin-primary">*</span>
                  </label>
                  <InputField
                    placeholder="Enter Sorting Position"
                    name="sortingIndex"
                  />
                  {methods.formState.errors?.sortingIndex && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors.sortingIndex.message}
                    </p>
                  )}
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
                  className="border-admin-btnBorder text-[#4A4545] hover:text-red-600"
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
                      redirect(
                        `${ROUTES.TRAINING_MANAGEMENT}${location.search}`,
                      )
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
              Add
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default AddTraining;

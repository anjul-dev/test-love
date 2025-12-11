import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
import { PromotionFormValuesType } from "@/types/promotion";
import { PromotionSchema } from "@/shared/lib/formSchemas/promotion";
import { useMutation, useQuery } from "@tanstack/react-query";
import { UpdatePromotionMutationConfig } from "@/shared/services/mutations/promotion";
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
  promotionCategoryNumberToName,
  promotionTypeNumberToName,
} from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { PromotionDetailsQueryConfig } from "@/shared/services/queries/promotion";
import { Upload } from "@/shared/lib/images";
import { allowedBannerUserTypes, resourceLabel } from "./AddPromotion";
import { getUserDesignation, getUserType } from "@/shared/lib/auth";
import { Calendar as CalendarComponent } from "@/shared/components/UI/SingleDatePicker";
import useClickOutside from "@/shared/hooks/useOutsideClick";

/**
 * Updates the promotion details based on user input.
 * @example
 * onSubmit({ title: "Promotion Title", media: file, promotionType: 1 })
 * // Redirects to the promotions management page with a success message.
 * @param {PromotionFormValuesType} data - The form values containing promotion details including title, category, media, and type.
 * @returns {Promise<void>} Resolves after updating the promotion and displaying a toast message; redirects upon success.
 * @description
 *   - Handles file uploads and URL normalization for media input fields.
 *   - Manages form state visibility including errors and loading indicators.
 *   - Executes GraphQL mutation to update promotions using mutateAsync function.
 */
const UpdatePromotion = () => {
  const uploadSingleFile = useSingleFileUpload();
  const { toast } = useToast();
  const userType = getUserType();
  const userDesignation = getUserDesignation();
  const { id } = useParams<{ id: string }>();
  const [showCalendar, setShowCalendar] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setShowCalendar(false));
  const { error: promotionDataError, data: promotionData } = useQuery(
    PromotionDetailsQueryConfig(id),
  );
  const methods = useForm<PromotionFormValuesType>({
    mode: "onChange",
    resolver: zodResolver(PromotionSchema),
  });
  const { mutateAsync } = useMutation(UpdatePromotionMutationConfig);
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Synchronizes promotion form data with remote server and handles UI feedback.
   * @example
   * sync({ media: someFile, thumbnail: someFile, promotionId: '123' })
   * Redirects to promotions management page
   * @param {PromotionFormValuesType} data - The promotion form values containing media, thumbnail, and other details.
   * @returns {void} Does not return a value but provides UI feedback through redirects and notifications.
   * @description
   *   - Handles file uploads for media and thumbnail fields if they are instances of File.
   *   - Normalizes URL for media if it is not a File.
   *   - Manages async operation while showing loading states and error notifications.
   */
  const onSubmit = async (data: PromotionFormValuesType) => {
    try {
      setSubmittingForm(true);
      const sortingDateString =
        data.sortingDate instanceof Date && !isNaN(data.sortingDate)
          ? `${data.sortingDate.getFullYear()}-${String(data.sortingDate.getMonth() + 1).padStart(2, "0")}-${String(data.sortingDate.getDate()).padStart(2, "0")}`
          : "";

      const updatedData: Record<string, any> = {
        ...data,
        sortingDate: sortingDateString,
      };

      if (data.media instanceof File)
        updatedData.media = await uploadSingleFile(data.media);
      else {
        updatedData.media = data.media ? normalizeUrl(data.media) : "";
      }
      if (data.thumbnail instanceof File)
        updatedData.thumbnail = await uploadSingleFile(data.thumbnail);
      updatedData.promotionId = id;
      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      redirect(`${ROUTES.PROMOTIONS_MANAGEMENT}${location.search}`);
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

  useEffect(() => {
    if (promotionData) {
      methods.reset({
        ...promotionData,
        sortingDate: promotionData.sortingDate
          ? new Date(promotionData.sortingDate)
          : undefined,
        sortingIndex: String(promotionData.sortingIndex),
      });
    }
  }, [promotionData]);

  useEffect(() => {
    if (promotionDataError) showErrorToast(promotionDataError);
  }, [promotionDataError]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                to={{
                  pathname: ROUTES.PROMOTIONS_MANAGEMENT,
                  search: location.search,
                }}
              >
                Newsroom Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Edit Newsroom
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white p-6 rounded-md shadow-sm space-y-8 ">
            <h2 className="text-lg font-semibold mb-6">Edit Newsroom</h2>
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
                <label htmlFor="category" className="font-medium text-sm">
                  Newsroom Category&nbsp;
                  <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={(value) => {
                    if (!value) return;
                    methods.setValue("promotionCategory", value, {
                      shouldValidate: true,
                    });
                  }}
                  value={methods.watch("promotionCategory")}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.promotionCategory &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Newsroom Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(promotionCategoryNumberToName).map(
                      (value: string) => (
                        <SelectItem key={value} value={value}>
                          {value}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.promotionCategory && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.promotionCategory.message}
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
                  Newsroom Type <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={(value) => {
                    if (!value) return;
                    methods.setValue("promotionType", value, {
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
                  value={methods.watch("promotionType")}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.promotionType &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Newsroom Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(promotionTypeNumberToName)?.map(
                      (name: string) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.promotionType && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.promotionType.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              {methods.watch("promotionType") ? (
                <label htmlFor="media" className="font-medium text-sm">
                  {resourceLabel[methods.getValues("promotionType")]}
                  &nbsp;
                  <span className="text-admin-primary">*</span>
                </label>
              ) : (
                <></>
              )}
              {methods.watch("promotionType") ===
                promotionTypeNumberToName[1] &&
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
              {methods.watch("promotionType") ===
              promotionTypeNumberToName[2] ? (
                <InputField
                  placeholder="Enter Video Link"
                  name="media"
                  fieldCss="w-[50%]"
                />
              ) : (
                <></>
              )}
              {methods.watch("promotionType") ===
                promotionTypeNumberToName[3] &&
                (methods.watch("media") ? (
                  <div
                    className="border border-gray-300 rounded relative"
                    style={{ width: "100px", height: "100px" }}
                  >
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
                    <div className="size-full flex items-center justify-center">
                      <img
                        src={
                          typeof methods.getValues("media") === "string"
                            ? methods.getValues("media")
                            : URL.createObjectURL(methods.getValues("media"))
                        }
                        alt="Preview"
                        className="size-full object-cover"
                      />
                    </div>
                  </div>
                ) : (
                  <ImageUploader name="media" maxSizeInMB={15}>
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
              {methods.formState.errors?.media && (
                <p className="text-sm text-red-500">
                  {methods.formState.errors.media.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              {methods.watch("promotionType") ===
                promotionTypeNumberToName[1] && (
                <>
                  <label htmlFor="media" className="font-medium text-sm">
                    {resourceLabel[methods.getValues("promotionType")]}{" "}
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
                          src={
                            typeof methods.getValues("thumbnail") === "string"
                              ? methods.getValues("thumbnail")
                              : URL.createObjectURL(
                                  methods.getValues("thumbnail"),
                                )
                          }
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
              {methods.watch("promotionType") ===
              promotionTypeNumberToName[2] ? (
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
                        `${ROUTES.PROMOTIONS_MANAGEMENT}${location.search}`,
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
              Update
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default UpdatePromotion;

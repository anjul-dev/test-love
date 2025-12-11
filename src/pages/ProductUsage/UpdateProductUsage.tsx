import { useEffect, useState } from "react";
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
import { X } from "lucide-react";
import { useToast } from "@/shared/hooks/useToast";
import { ProductUsageFormValuesType } from "@/types/productUsage";
import { ProductUsageSchema } from "@/shared/lib/formSchemas/productUsage";
import { useMutation, useQuery } from "@tanstack/react-query";
import { UpdateProductUsageMutationConfig } from "@/shared/services/mutations/productUsage";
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
import { productUsageTypeNumberToName } from "@/shared/lib/constants";
import { ProductUsageDetailsQueryConfig } from "@/shared/services/queries/productUsage";
import { Upload } from "@/shared/lib/images";
import { ProductCategoryType, ProductsType } from "@/types/product";
import {
  ProductCategoryQueryConfig,
  ProductTypesQueryConfig,
} from "@/shared/services/queries/product";

/**
 * Handles the submission and updating of product usage information.
 * @example
 * onSubmit(formData)
 * // redirects to the product usage management page upon successful update
 * @param {ProductUsageFormValuesType} data - Form data containing product usage information.
 * @returns {Promise<void>} Resolves when the product usage information has been successfully updated.
 * @description
 *   - Utilizes single file upload for media and normalizes media URLs.
 *   - Displays toast messages based on the result of the form submission or errors.
 *   - Handles form validation and error displays for different input fields.
 *   - Manages form reset and pre-filling based on existing product usage data.
 */
const UpdateProductUsage = () => {
  const uploadSingleFile = useSingleFileUpload();
  const { toast } = useToast();
  const { id } = useParams<{ id: string }>();
  const [selectedProductTypeId, setSelectedProductTypeId] = useState("");

  const { error: productUsageDataError, data: productUsageData } = useQuery(
    ProductUsageDetailsQueryConfig(id),
  );
  const { error: productTypeError, data: productTypes } = useQuery<
    ProductsType[]
  >(ProductTypesQueryConfig);
  const { error: productCategoriesError, data: productCategories } = useQuery<
    ProductCategoryType[]
  >(ProductCategoryQueryConfig(selectedProductTypeId));

  const methods = useForm<ProductUsageFormValuesType>({
    mode: "onChange",
    resolver: zodResolver(ProductUsageSchema),
  });
  const { mutateAsync } = useMutation(UpdateProductUsageMutationConfig);
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Handles the synchronization process for updating product usage data.
   * @example
   * sync({ media: FileObject, someKey: 'someValue' })
   * // Redirects to product usage management route
   * @param {ProductUsageFormValuesType} data - Data object containing product usage information to be updated.
   * @returns {void} No return value.
   * @description
   *   - If 'media' is a file, it uploads the file and updates 'media' with the file URL.
   *   - If 'media' is a URL, it normalizes the URL.
   *   - Sets a unique product usage ID before sending the data.
   *   - Manages toast notifications for success or error feedback.
   */
  const onSubmit = async (data: ProductUsageFormValuesType) => {
    try {
      setSubmittingForm(true);
      const updatedData: Record<string, any> = { ...data };
      if (data.media instanceof File)
        updatedData.media = await uploadSingleFile(data.media);
      else {
        updatedData.media = data.media ? normalizeUrl(data.media) : "";
      }
      updatedData.productUsageId = id;
      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      redirect(`${ROUTES.PRODUCT_USAGE_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  const updateSelectedProductTypeId = (productType: string) => {
    const selectedProductTypeId = productTypes?.find(
      (type) => type.name === productType,
    )?._id;
    if (selectedProductTypeId) setSelectedProductTypeId(selectedProductTypeId);
  };
  const handleProductTypeChange = (productType: string) => {
    if (!productType) return;
    methods.setValue("productType", productType, {
      shouldValidate: true,
    });
    methods.setValue("productCategory", undefined);
    updateSelectedProductTypeId(productType);
  };

  const handleProductCategoryChange = (selectedCategory: string) => {
    if (!selectedCategory) return;
    methods.setValue("productCategory", selectedCategory, {
      shouldValidate: true,
    });
  };
  useEffect(() => {
    if (productUsageData) {
      methods.reset(productUsageData);
      updateSelectedProductTypeId(productUsageData.productType);
    }
  }, [productUsageData]);

  useEffect(() => {
    [productUsageDataError, productTypeError, productCategoriesError].forEach(
      (err) => {
        if (err) showErrorToast(err);
      },
    );
  }, [productUsageDataError, productTypeError, productCategoriesError]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                to={{
                  pathname: ROUTES.PRODUCT_USAGE_MANAGEMENT,
                  search: location.search,
                }}
              >
                Product Usage Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Edit Product Usage
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white p-6 rounded-md shadow-sm space-y-8 ">
            <h2 className="text-lg font-semibold mb-6">Edit Product Usage</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="title" className="font-medium text-sm">
                  Product Usage Title{" "}
                  <span className="text-admin-primary">*</span>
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
                <Select
                  onValueChange={handleProductTypeChange}
                  value={methods.watch("productType") || ""}
                >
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
                      <SelectItem key={_id} value={name}>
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
                  onValueChange={handleProductCategoryChange}
                  value={methods.watch("productCategory") || ""}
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
                    {productCategories?.map(({ _id, name }) => (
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
                <label htmlFor="type" className="font-medium text-sm">
                  Product Usage Type{" "}
                  <span className="text-admin-primary">*</span>
                </label>
                <Select
                  onValueChange={(value) => {
                    if (!value) return;
                    methods.setValue("mediaType", value, {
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
                  value={methods.watch("mediaType")}
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.mediaType &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Product Usage Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(productUsageTypeNumberToName)?.map(
                      (name: string) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.mediaType && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.mediaType.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              {methods.watch("mediaType") ? (
                <label htmlFor="media" className="font-medium text-sm">
                  {methods.watch("mediaType") ===
                  productUsageTypeNumberToName[1]
                    ? "Upload Image"
                    : "Video Link"}
                  &nbsp;
                  <span className="text-admin-primary">*</span>
                </label>
              ) : (
                <></>
              )}
              {methods.watch("mediaType") === productUsageTypeNumberToName[1] &&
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
                  <ImageUploader name="media" maxSizeInMB={5}>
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
              {methods.watch("mediaType") ===
              productUsageTypeNumberToName[2] ? (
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
              {methods.watch("mediaType") ===
              productUsageTypeNumberToName[2] ? (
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
                        `${ROUTES.PRODUCT_USAGE_MANAGEMENT}${location.search}`,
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

export default UpdateProductUsage;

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
import { Calendar, ChevronDown, X } from "lucide-react";
import { useToast } from "@/shared/hooks/useToast";
import {
  ProductCategoryType,
  ProductFormValuesType,
  ProductsType,
  SpecificationItemFormValuesType,
} from "@/types/product";
import { ProductSchema } from "@/shared/lib/formSchemas/product";
import { useMutation, useQuery } from "@tanstack/react-query";
import { UpdateProductMutationConfig } from "@/shared/services/mutations/product";
import { ROUTES } from "@/shared/lib/routesConstants";
import InputField from "@/containers/fields/InputField";
import {
  ProductCategoryQueryConfig,
  ProductDetailsQueryConfig,
  ProductSubCategoryQueryConfig,
  ProductTypesQueryConfig,
  ProductUsageListQueryConfig,
} from "@/shared/services/queries/product";
import ImageUploader from "@/containers/fields/ImageUploader.tsx";
import {
  MAX_PRODUCT_IMAGES,
  productUsageTypeNumberToName,
} from "@/shared/lib/constants";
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
import { showErrorToast } from "@/shared/lib/showToast";
import useSingleFileUpload from "@/shared/hooks/useSingleFileUpload";
import {
  cn,
  formatDate,
  normalizeUrl,
  truncateWithEllipsis,
} from "@/shared/lib/helperFunctions";
import TextEditor from "@/containers/fields/CustomEditor";
import ProductSpecificationForm from "@/shared/components/Products/AddSpecifications";
import SpecificationsCard from "@/shared/components/Products/SpecificationCard";
import { z } from "zod";
import { getApplicationThumbnailUrl, processFilesDeep } from "./AddProduct";
import { ImagePlaceholder, Upload } from "@/shared/lib/images";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from "@/shared/components/UI/DropdownMenu";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { ProductUsageType } from "@/types/productUsage";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/UI/Tooltip";
import { Calendar as CalendarComponent } from "@/shared/components/UI/SingleDatePicker";
import useClickOutside from "@/shared/hooks/useOutsideClick";

const UpdateProduct = () => {
  const { toast } = useToast();
  const uploadSingleFile = useSingleFileUpload();
  const [showCalendar, setShowCalendar] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setShowCalendar(false));
  const { id } = useParams<{ id: string }>();
  const [editSpecIndex, setEditSpecIndex] = useState<number | null>(null);
  const [selectedProductCategory, setSelectedProductCategory] =
    useState<ProductCategoryType | null>(null);
  const [selectedProductTypeId, setSelectedProductTypeId] = useState("");
  const [resetKeyFeatures, setResetKeyFeatures] = useState(false);
  const [dynamicSchema, setDynamicSchema] = useState(ProductSchema);
  const [submittingForm, setSubmittingForm] = useState(false);

  const methods = useForm<ProductFormValuesType>({
    mode: "onChange",
    resolver: zodResolver(dynamicSchema),
  });

  const { error, data: productData } = useQuery(ProductDetailsQueryConfig(id));
  const { mutateAsync } = useMutation(UpdateProductMutationConfig);

  const { error: productTypeError, data: productTypes } = useQuery<
    ProductsType[]
  >(ProductTypesQueryConfig);
  const { error: productCategoriesError, data: productCategories } = useQuery<
    ProductCategoryType[]
  >(ProductCategoryQueryConfig(selectedProductTypeId));
  const { error: productSubCategoriesError, data: productSubCategories } =
    useQuery<ProductCategoryType[]>(
      ProductSubCategoryQueryConfig(
        selectedProductCategory?._id,
        Boolean(selectedProductCategory?.isSubCategoryAvailable),
      ),
    );
  const { error: productApplicationsError, data: popularApplicationsData } =
    useQuery<ProductUsageType[]>(
      ProductUsageListQueryConfig({
        productType: methods.getValues("productType"),
        productCategory: methods.getValues("productCategory"),
      }),
    );

  /**
   * Synchronizes and processes product form data before submission.
   * @example
   * sync(productData)
   * // Returns after performing asynchronous operations and updating data.
   * @param {ProductFormValues} data - The form values containing product data to be processed.
   * @returns {Promise<void>} Returns a promise that resolves when the operation is complete.
   * @description
   *   - Converts price value to string format if available.
   *   - Normalizes the website link using the `normalizeUrl` function.
   *   - Assigns `_id` values for product types, categories, and subcategories by matching their names.
   *   - Extracts key features based on selected product category, including cleaning up unused properties.
   */
  const onSubmit = async (data: ProductFormValuesType) => {
    try {
      setSubmittingForm(true);
      const sortingDateString =
        data.sortingDate instanceof Date && !isNaN(data.sortingDate)
          ? `${data.sortingDate.getFullYear()}-${String(data.sortingDate.getMonth() + 1).padStart(2, "0")}-${String(data.sortingDate.getDate()).padStart(2, "0")}`
          : "";

      // Create new object with string date for backend
      const modifiedData = {
        ...data,
        sortingDate: sortingDateString,
      };
      const updatedData = await processFilesDeep(
        modifiedData,
        uploadSingleFile,
      );
      updatedData.price = updatedData.price
        ? updatedData.price?.toString()
        : "";
      updatedData.websiteLink = updatedData.websiteLink
        ? normalizeUrl(updatedData.websiteLink)
        : "";
      updatedData.promotionText = updatedData.promotionText || "";
      updatedData.productId = id;
      updatedData.productTypeId = productTypes?.find(
        (m) => m.name === data.productType,
      )?._id;
      updatedData.productCategoryId = productCategories?.find(
        (m) => m.name === data.productCategory,
      )?._id;

      if (data.productSubCategory)
        updatedData.productSubCategoryId = productSubCategories?.find(
          (m) => m.name === data.productSubCategory,
        )?._id;

      const keyFeatures =
        selectedProductCategory?.key?.map(({ index, title }) => {
          const value = updatedData[title] ?? "";
          delete updatedData[title]; // Remove from root object
          return { index, title, value: value?.trim() };
        }) || [];
      // Assign `keyFeatures` and proceed
      updatedData.keyFeautures = keyFeatures;
      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      redirect(`${ROUTES.PRODUCTS_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  const handleRemoveImage = (name: string, index: number) => {
    const updatedImages = methods
      .getValues(name)
      .filter((_: string | File, i: number) => i !== index); // Remove the image at the given index
    methods.setValue(name, updatedImages, { shouldValidate: true });
  };
  const handleSpecificationDelete = (specificationIndex: number) => {
    const updatedSpecifications = methods
      .getValues("specification")
      ?.filter(
        (_: SpecificationItemFormValuesType, index: number) =>
          specificationIndex !== index,
      );
    methods.setValue("specification", updatedSpecifications, {
      shouldValidate: true,
    });
  };

  /**
   * Updates and resets the dynamic product schema based on selected category keys.
   * @example
   * updateProductSchemaFunction(selectedProductCategory, ProductSchema, methods, setDynamicSchema, resetKeyFeatures)
   * // Returns an updated product schema and potentially resets form fields.
   * @param {Object} selectedProductCategory - Contains keys used to dynamically extend the product schema.
   * @param {Object} ProductSchema - The base product schema that is extended with dynamic fields.
   * @param {Object} methods - Contains functions to handle form values and actions like reset.
   * @param {Function} setDynamicSchema - Function to set the updated schema with dynamic fields.
   * @param {boolean} resetKeyFeatures - Flag to determine whether to reset form fields based on the updated schema.
   * @returns {void} This function does not return anything.
   * @description
   *   - Utilizes Zod for dynamic schema generation and validation.
   *   - Optional fields are preprocessed to handle undefined values.
   *   - Merges additional dynamic fields into the base schema.
   *   - Resets form fields to include only keys present in the base schema when `resetKeyFeatures` is true.
   */
  const updateProductFormSchema = () => {
    let updatedProductSchema = ProductSchema;
    const keys = selectedProductCategory?.key;
    if (keys?.length) {
      const dynamicFields: Record<string, z.ZodTypeAny> = {};

      keys.forEach((item) => {
        dynamicFields[item.title] = item.isMandatory
          ? z
              .string({ required_error: `${item.title} is required` })
              .trim()
              .min(1, `${item.title} is required`)
              .min(3, `${item.title} must be at least 3 characters`)
          : z.preprocess(
              (val) => (val ? val : undefined),
              z
                .string()
                .trim()
                .min(3, `${item.title} must be at least 3 characters`)
                .optional(),
            );
      });

      // Merge base schema with dynamic fields
      updatedProductSchema = ProductSchema.extend(
        dynamicFields,
      ) as typeof ProductSchema;
    }
    setDynamicSchema(updatedProductSchema);

    if (resetKeyFeatures) {
      const currentValues = methods.getValues();
      const schemaFields = Object.keys(ProductSchema.shape);

      const cleanedValues = Object.fromEntries(
        Object.entries(currentValues).filter(([key]) =>
          schemaFields.includes(key),
        ),
      );
      methods.reset(cleanedValues);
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
    methods.setValue("productSubCategory", undefined);
    methods.setValue("popularApplications", undefined);
    updateSelectedProductTypeId(productType);
  };

  /**
   * Updates the product category and related fields based on the selected category.
   * @example
   * updateProductCategory('Electronics')
   * // Sets product category to 'Electronics', resets sub-category and applications, and updates the selected product category.
   * @param {string} selectedCategory - The name of the selected product category.
   * @returns {void} No value is returned from this function.
   * @description
   *   - Ensures that the "productCategory" field is set with validation.
   *   - The "productSubCategory" field is reset to an empty string.
   *   - The "popularApplications" field is reset to undefined.
   *   - Updates the state with the matched product category.
   */
  const handleProductCategoryChange = (selectedCategory: string) => {
    if (!selectedCategory) return;
    methods.setValue("productCategory", selectedCategory, {
      shouldValidate: true,
    });
    methods.setValue("productSubCategory", "");
    methods.setValue("popularApplications", undefined);

    const selectedProductCategory = productCategories?.find(
      (category) => category.name === selectedCategory,
    );
    if (selectedProductCategory)
      setSelectedProductCategory(selectedProductCategory);
    setResetKeyFeatures(true);
  };
  /**
   * Toggles the inclusion of a product application in the list of selected applications.
   * @example
   * application(productUsage)
   * Updates the list of applications by either adding or removing the specified product usage.
   * @param {ProductUsage} application - The product application to be toggled in the selected applications list.
   * @returns {void} No return value. The method updates the values directly.
   * @description
   *   - Uses the methods.getValues function to retrieve the current list of applications.
   *   - Checks if the application is already included using some method.
   *   - Updates the list by filtering or adding the application based on its current presence.
   *   - Uses methods.setValue to update the application state with validation.
   */
  const togglePopularApplication = (application: ProductUsageType) => {
    const selectedApplications = methods.getValues("popularApplications") ?? [];

    const exists = selectedApplications?.some(
      (a: ProductUsageType) => a._id === application._id,
    );

    const updatedValues = exists
      ? selectedApplications.filter(
          (a: ProductUsageType) => a._id !== application._id,
        )
      : [...selectedApplications, application];

    methods.setValue("popularApplications", updatedValues, {
      shouldValidate: true,
    });
  };

  const allApplicationsSelected = popularApplicationsData?.every((app) =>
    methods
      .getValues("popularApplications")
      ?.some((selectedApp: ProductUsageType) => selectedApp._id === app._id),
  );

  useEffect(() => {
    if (selectedProductCategory) updateProductFormSchema();
  }, [selectedProductCategory]);

  useEffect(() => {
    if (productCategories) {
      const updatedProductCategory = productCategories?.find(
        (category: ProductCategoryType) =>
          category.name === productData.productCategory,
      );
      if (updatedProductCategory) {
        setSelectedProductCategory(updatedProductCategory);
        setResetKeyFeatures(false);
      }
    }
  }, [productCategories, productData]);

  const parseDate = (dateValue) => {
    if (!dateValue) return undefined;

    // If it's already a Date object, return it
    if (dateValue instanceof Date) {
      return isNaN(dateValue.getTime()) ? undefined : dateValue;
    }

    // If it's a string, try to parse it
    if (typeof dateValue === "string") {
      const parsedDate = new Date(dateValue);
      return isNaN(parsedDate.getTime()) ? undefined : parsedDate;
    }

    return undefined;
  };

  // Replace your existing useEffect for productData with this:
  useEffect(() => {
    if (productData) {
      const dynamicValues = {};

      // Map keyFeatures array to { title: value }
      if (Array.isArray(productData.keyFeautures)) {
        for (const feature of productData.keyFeautures) {
          dynamicValues[feature.title] = feature.value;
        }
      }

      // Create a copy to avoid mutating the original data
      const productDataCopy = { ...productData };
      delete productDataCopy.keyFeautres;

      // Parse and convert sortingDate
      // const date =
      //   productData.sortingDate instanceof Date &&
      //   !isNaN(productData.sortingDate)
      //     ? `${productData.sortingDate.getFullYear()}/${String(productData.sortingDate.getMonth() + 1).padStart(2, "0")}/${String(productData.sortingDate.getDate()).padStart(2, "0")}`
      //     : "";
      const parsedSortingDate = parseDate(formatDate(productData.sortingDate));

      const formattedProductData = {
        ...productDataCopy,
           sortingDate: productData.sortingDate
          ? new Date(productData.sortingDate)
          : undefined,
        sortingIndex: String(productDataCopy.sortingIndex),
      };

      methods.reset({
        ...formattedProductData,
        ...dynamicValues,
      });

      updateSelectedProductTypeId(productData.productType);
    }
  }, [productData, methods]);

  useEffect(() => {
    [
      error,
      productTypeError,
      productCategoriesError,
      productSubCategoriesError,
      productApplicationsError,
    ].forEach((err) => {
      if (err) showErrorToast(err);
    });
  }, [
    error,
    productTypeError,
    productCategoriesError,
    productSubCategoriesError,
    productApplicationsError,
  ]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to={`${ROUTES.PRODUCTS_MANAGEMENT}${location.search}`}>
                Product Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Edit Product
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white p-6 rounded-md shadow-sm space-y-8 ">
            <h2 className="text-lg font-semibold mb-6">Edit Product</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="modelNumber" className="font-medium text-sm">
                  Model Number <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  placeholder="Enter Model Number"
                  name="modelNumber"
                  fieldCss="border border-gray-300"
                />
                {methods.formState.errors?.modelNumber && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.modelNumber.message}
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
                <label
                  htmlFor="productSubCategory"
                  className="font-medium text-sm"
                >
                  Product Sub Category
                </label>
                <Select
                  onValueChange={(value) => {
                    if (!value) return;
                    methods.setValue("productSubCategory", value);
                  }}
                  value={methods.watch("productSubCategory") || ""}
                  disabled={
                    !(methods.watch("productCategory") && productSubCategories)
                  }
                >
                  <SelectTrigger
                    className={cn(
                      "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                      methods.formState.errors?.productSubCategory &&
                        "border border-red-500",
                    )}
                  >
                    <SelectValue placeholder="Select Product Sub Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {productSubCategories?.map(({ name, _id }) => (
                      <SelectItem key={_id} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {methods.formState.errors?.productSubCategory && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.productSubCategory.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="price" className="block text-sm font-medium">
                  Price ( In INR) ₹
                </label>
                <InputField
                  type="number"
                  placeholder="Enter Price"
                  name="price"
                  maxLength={6}
                  onChange={() =>
                    methods.getValues("price") <= 0 &&
                    methods.setValue("promotionText", "")
                  }
                />
                {methods.formState.errors?.price && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.price.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="promotionText"
                  className="block text-sm font-medium"
                >
                  Promotional Text
                </label>
                <InputField
                  placeholder="Enter Promotional Text"
                  name="promotionText"
                  disabled={
                    !methods.watch("price") || methods.watch("price") <= 0
                  }
                />
                {methods.formState.errors?.promotionText && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.promotionText.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="websiteLink"
                  className="block text-sm font-medium"
                >
                  Website Link
                </label>
                <InputField
                  placeholder="Enter Website Link"
                  name="websiteLink"
                />
                {methods.formState.errors?.websiteLink && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.websiteLink.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="websiteLink"
                className="block text-sm font-medium"
              >
                Images <span className="text-admin-primary">*</span>
                <p className="text-xs text-gray-500">
                  Recommended: Upload an image with a 1:1 aspect ratio
                </p>
              </label>
              <div className="flex gap-3 mt-2 flex-wrap">
                {methods.watch("images")?.length >=
                MAX_PRODUCT_IMAGES ? null : (
                  <div className="flex flex-col items-start gap-2">
                    <ImageUploader name="images" multiple maxSizeInMB={5}>
                      {(handleAddImage) => (
                        <div
                          className={cn(
                            "border border-black p-4 rounded-xl hover:bg-gray-100 hover:shadow transition cursor-pointer flex items-center justify-center",
                            methods.formState.errors?.images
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
                  </div>
                )}

                {(methods.getValues("images") as (string | File)[])?.map(
                  (image, index) => (
                    <div
                      key={`image-${index}`}
                      className="border border-gray-300 rounded relative"
                      style={{ width: "100px", height: "100px" }}
                    >
                      <button
                        type="button"
                        className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                        onClick={() => handleRemoveImage("images", index)}
                      >
                        <X size={16} className="text-red-600" />
                      </button>
                      <div className="size-full flex items-center justify-center">
                        <img
                          src={
                            typeof image === "string"
                              ? image
                              : URL.createObjectURL(image)
                          }
                          alt="Preview"
                          className="size-full object-cover"
                        />
                      </div>
                    </div>
                  ),
                )}
              </div>
              <div>
                {methods.formState.errors?.images && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.images.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="extendWarrantyImage"
                className="block text-sm font-medium"
              >
                Extended Warranty Image
              </label>
              <div className="flex gap-3 mt-2 flex-wrap">
                {methods.watch("extendWarrantyImage") ? (
                  <div
                    className="border border-gray-300 rounded relative"
                    style={{ width: "100px", height: "100px" }}
                  >
                    <button
                      type="button"
                      className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                      onClick={() =>
                        methods.setValue("extendWarrantyImage", "", {
                          shouldValidate: true,
                        })
                      }
                    >
                      <X size={16} className="text-red-600" />
                    </button>
                    <div className="size-full flex items-center justify-center">
                      <img
                        src={
                          typeof methods.getValues("extendWarrantyImage") ===
                          "string"
                            ? methods.getValues("extendWarrantyImage")
                            : URL.createObjectURL(
                                methods.getValues("extendWarrantyImage"),
                              )
                        }
                        alt="Preview"
                        className="size-full"
                      />
                    </div>
                  </div>
                ) : (
                  <ImageUploader
                    name="extendWarrantyImage"
                    maxSizeInMB={5}
                    allowedTypes={["image/png", "image/jpeg", "image/jpg"]}
                    accept=".png, .jpg, .jpeg"
                  >
                    {(handleAddImage) => (
                      <div
                        className={cn(
                          "border border-black p-4 rounded-xl hover:bg-gray-100 hover:shadow transition cursor-pointer flex items-center justify-center",
                          methods.formState.errors?.extendWarrantyImage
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
              </div>
              <div>
                {methods.formState.errors?.extendWarrantyImage && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.extendWarrantyImage.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="productSubCategory"
                className="font-medium text-sm"
              >
                Popular Applications
                {/* <span className="text-admin-primary">*</span> */}
              </label>
              <div className="relative w-full">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    asChild
                    disabled={!methods.getValues("productCategory")}
                    className={cn(
                      !methods.getValues("productCategory") &&
                        "pointer-events-none opacity-50",
                      methods.formState.errors?.popularApplications &&
                        "border border-red-500",
                    )}
                  >
                    <button
                      className="w-full h-12 text-left px-3 py-2 border border-gray-300 rounded bg-white flex items-center justify-between"
                      id="popularApplications"
                    >
                      <span className="text-sm truncate">
                        {methods.getValues("popularApplications")?.length
                          ? methods
                              .getValues("popularApplications")
                              .map((a: ProductUsageType) => a.title)
                              .join(", ")
                          : "Select Popular Applications"}
                      </span>
                      <ChevronDown className="size-4 text-gray-500" />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuPortal>
                    <DropdownMenuContent
                      className="p-2 rounded-md shadow-lg border border-gray-200 bg-white max-h-72 overflow-auto"
                      style={{
                        width: "var(--radix-dropdown-menu-trigger-width)",
                      }}
                    >
                      {popularApplicationsData?.length ? (
                        <>
                          <DropdownMenuItem
                            key="All Popular Applications"
                            asChild
                            onClick={() => {
                              methods.setValue(
                                "popularApplications",
                                allApplicationsSelected
                                  ? []
                                  : popularApplicationsData,
                                { shouldValidate: true },
                              );
                            }}
                          >
                            <div className="flex items-center gap-2 px-2 py-1 cursor-pointer">
                              <Checkbox checked={allApplicationsSelected} />
                              <img
                                src={ImagePlaceholder}
                                alt="All Popular Applications"
                                className="size-12 object-cover rounded border"
                              />
                              <span className="text-sm">
                                All Popular Applications
                              </span>
                            </div>
                          </DropdownMenuItem>
                          {popularApplicationsData.map((application, index) => {
                            const thumbnailUrl = getApplicationThumbnailUrl(
                              application.media,
                              application.mediaType,
                              productUsageTypeNumberToName[1],
                            );
                            const selected = methods
                              .getValues("popularApplications")
                              ?.some(
                                (app: ProductUsageType) =>
                                  app._id === application._id,
                              );
                            return (
                              <DropdownMenuItem
                                key={`${application._id}-${index}`}
                                asChild
                                onClick={() =>
                                  togglePopularApplication(application)
                                }
                              >
                                <div className="flex items-center gap-2 px-2 py-1 cursor-pointer">
                                  <Checkbox checked={selected} />
                                  <img
                                    src={thumbnailUrl}
                                    alt={application.title}
                                    className="size-12 object-cover rounded border"
                                  />
                                  <span className="text-sm">
                                    {application.title}
                                  </span>
                                </div>
                              </DropdownMenuItem>
                            );
                          })}
                        </>
                      ) : (
                        <DropdownMenuItem asChild disabled>
                          <div className="flex items-center gap-2 px-2 py-1">
                            <span className="text-sm">
                              No popular applications available
                            </span>
                          </div>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenuPortal>
                </DropdownMenu>

                {/* Selected Chips */}
                <div className="mt-3 flex flex-wrap gap-3">
                  {methods
                    .watch("popularApplications")
                    ?.map((application: ProductUsageType, index: string) => {
                      const thumbnailUrl = getApplicationThumbnailUrl(
                        application.media,
                        application.mediaType,
                        productUsageTypeNumberToName[1],
                      );
                      return (
                        <div
                          key={`${application._id}-${index}`}
                          className="flex items-center gap-2 bg-muted border border-border rounded-lg px-2 py-1"
                        >
                          <img
                            src={thumbnailUrl}
                            alt={application.title}
                            className="size-12 rounded object-cover"
                          />
                          <Tooltip>
                            <TooltipTrigger>
                              <span className="text-sm">
                                {truncateWithEllipsis(
                                  application.title,
                                  false,
                                  35,
                                )}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              {application.title}
                            </TooltipContent>
                          </Tooltip>
                          <button
                            type="button"
                            onClick={() =>
                              togglePopularApplication(application)
                            }
                            className="ml-1 text-gray-500 hover:text-gray-700"
                          >
                            <X size={14} color="#E41D2D" />
                          </button>
                        </div>
                      );
                    })}
                </div>
                {methods.formState.errors?.popularApplications && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.popularApplications.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="description"
                className="block text-sm font-medium"
              >
                Description <span className="text-admin-primary">*</span>
              </label>
              <TextEditor placeholder="Enter Description" name="description" />
              {methods.formState.errors?.description && (
                <p className="text-sm text-red-500">
                  {methods.formState.errors.description.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <label
                  htmlFor="specification"
                  className="block text-sm font-medium"
                >
                  Specifications <span className="text-admin-primary">*</span>
                </label>
                <ProductSpecificationForm
                  editIndex={editSpecIndex}
                  onEditDone={() => setEditSpecIndex(null)}
                />
              </div>
              <div className="space-y-6">
                {methods
                  .watch("specification")
                  ?.map(
                    (
                      specification: SpecificationItemFormValuesType,
                      index: number,
                    ) => (
                      <SpecificationsCard
                        key={`${specification.label}-${index}`}
                        content={specification}
                        handleDelete={() => handleSpecificationDelete(index)}
                        handleEdit={() => setEditSpecIndex(index)}
                      />
                    ),
                  )}
              </div>
              {methods.formState.errors?.specification && (
                <p className="text-sm text-red-500">
                  {methods.formState.errors.specification.message ||
                    methods.formState.errors.specification.root?.message}
                </p>
              )}
            </div>
            {selectedProductCategory &&
              selectedProductCategory.key?.length > 0 &&
              selectedProductCategory.key.map((field) => (
                <div className="space-y-2" key={Math.random()}>
                  <label
                    htmlFor={field.title}
                    className="block text-sm font-medium"
                  >
                    {field.title}
                    {field.isMandatory && (
                      <span className="text-red-500"> *</span>
                    )}
                  </label>
                  <TextEditor
                    name={field.title}
                    placeholder={`Enter ${field.title}`}
                  />
                  {methods.formState.errors?.[field.title] && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors[field.title]?.message as string}
                    </p>
                  )}
                </div>
              ))}
            <div className="grid grid-cols-1 md:grid-cols-8 gap-6">
              <div className="space-y-2">
                <label htmlFor="brochures" className="font-medium text-sm">
                  Brochures
                </label>
                {methods.watch("brochures") ? (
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
                        methods.setValue("brochures", "", {
                          shouldValidate: true,
                        })
                      }
                    >
                      <X size={16} className="text-red-600" />
                    </button>
                  </div>
                ) : (
                  <ImageUploader
                    name="brochures"
                    accept=".pdf"
                    allowedTypes={["application/pdf"]}
                    maxSizeInMB={35}
                  >
                    {(handleAddImage) => (
                      <div
                        className={cn(
                          "border border-black p-4 rounded-xl hover:bg-gray-100 hover:shadow transition cursor-pointer flex items-center justify-center",
                          methods.formState.errors?.brochures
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
                {methods.formState.errors?.brochures && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.brochures.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="catalogs" className="font-medium text-sm">
                  Catalogs
                </label>
                {methods.watch("catalogs") ? (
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
                        methods.setValue("catalogs", "", {
                          shouldValidate: true,
                        })
                      }
                    >
                      <X size={16} className="text-red-600" />
                    </button>
                  </div>
                ) : (
                  <ImageUploader
                    name="catalogs"
                    accept=".pdf"
                    allowedTypes={["application/pdf"]}
                    maxSizeInMB={35}
                  >
                    {(handleAddImage) => (
                      <div
                        className={cn(
                          "border border-black p-4 rounded-xl hover:bg-gray-100 hover:shadow transition cursor-pointer flex items-center justify-center",
                          methods.formState.errors?.catalogs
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
                {methods.formState.errors?.catalogs && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.catalogs.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label htmlFor="manuals" className="font-medium text-sm">
                  Manuals
                </label>
                {methods.watch("manuals") ? (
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
                        methods.setValue("manuals", "", {
                          shouldValidate: true,
                        })
                      }
                    >
                      <X size={16} className="text-red-600" />
                    </button>
                  </div>
                ) : (
                  <ImageUploader
                    name="manuals"
                    accept=".pdf"
                    allowedTypes={["application/pdf"]}
                    maxSizeInMB={35}
                  >
                    {(handleAddImage) => (
                      <div
                        className={cn(
                          "border border-black p-4 rounded-xl hover:bg-gray-100 hover:shadow transition cursor-pointer flex items-center justify-center",
                          methods.formState.errors?.manuals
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
                {methods.formState.errors?.manuals && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.manuals.message}
                  </p>
                )}
              </div>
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
                        `${ROUTES.PRODUCTS_MANAGEMENT}${location.search}`,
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
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Update
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default UpdateProduct;

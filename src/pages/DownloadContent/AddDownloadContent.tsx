import { useEffect, useState } from "react";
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
import { X } from "lucide-react";
import { useToast } from "@/shared/hooks/useToast";
import { DownloadContentFormValuesType } from "@/types/downloadContent";
import { DownloadContentSchema } from "@/shared/lib/formSchemas/downloadContent";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AddDownloadContentMutationConfig } from "@/shared/services/mutations/downloadContent";
import { ROUTES } from "@/shared/lib/routesConstants";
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
import { cn } from "@/shared/lib/helperFunctions";
import { downloadContentTypeLabelAndValues } from "@/shared/lib/constants";
import { Upload } from "@/shared/lib/images";
import { ProductCategoryType, ProductsType } from "@/types/product";

/**
 * Handles the submission of the download content form, uploads media if necessary, and redirects on success.
 * @example
 * onSubmit({
 *   productType: "typeName",
 *   productCategory: "categoryName",
 *   contentType: "PDF",
 *   media: file // File instance
 * })
 * Promise<void>
 * @param {DownloadContentFormValuesType} data - Form data including fields like productType, productCategory, contentType, and media.
 * @returns {Promise<void>} Resolves when the form has been successfully submitted and processed.
 * @description
 *   - Uploads the media file if it's of type File and replaces it with a URL.
 *   - Displays a toast with the response message upon successful submission.
 *   - Redirects to the download content management page after successful submission.
 *   - Handles and displays errors via toast notifications.
 */
const AddDownloadContent = () => {
  const uploadSingleFile = useSingleFileUpload();
  const { toast } = useToast();
  const [selectedProductTypeId, setSelectedProductTypeId] = useState("");

  const methods = useForm<DownloadContentFormValuesType>({
    mode: "onChange",
    resolver: zodResolver(DownloadContentSchema),
  });
  const { mutateAsync } = useMutation(AddDownloadContentMutationConfig);

  const { error: productTypeError, data: productTypes } = useQuery<
    ProductsType[]
  >(ProductTypesQueryConfig);

  const { error: productCategoriesError, data: productCategories } = useQuery<
    ProductCategoryType[]
  >(ProductCategoryQueryConfig(selectedProductTypeId));
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Synchronizes data with the server by uploading media and sending updated content.
   * @example
   * sync({ media: fileObject, otherData: 'example' })
   * undefined
   * @param {DownloadContentFormValuesType} data - Contains content data, possibly including a media file.
   * @returns {Promise<void>} No return value but indicates the completion of the sync process.
   * @description
   *   - Utilizes `uploadSingleFile` to handle media file uploads if `media` is a File.
   *   - Calls `mutateAsync` to send updated data to the server.
   *   - Displays a toast with the server response message.
   *   - Redirects to download content management page upon synchronization success.
   */
  const onSubmit = async (data: DownloadContentFormValuesType) => {
    try {
      setSubmittingForm(true);
      const updatedData = { ...data };
      if (updatedData.media instanceof File) {
        updatedData.media = await uploadSingleFile(updatedData.media);
      }
      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      redirect(`${ROUTES.DOWNLOAD_CONTENT_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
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
              <Link
                to={`${ROUTES.DOWNLOAD_CONTENT_MANAGEMENT}${location.search}`}
              >
                Download Content Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Add Content
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white rounded-md shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-6">Add Content</h2>
            <div className="grid lg:grid-cols-2">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="productType"
                      className="font-medium text-sm"
                    >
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
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="productCategory"
                      className="font-medium text-sm"
                    >
                      Product Category
                      <span className="text-admin-primary">*</span>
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
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="productType"
                      className="font-medium text-sm"
                    >
                      Content Type <span className="text-admin-primary">*</span>
                    </label>
                    <Select
                      onValueChange={(value) => {
                        methods.setValue("contentType", value, {
                          shouldValidate: true,
                        });
                      }}
                    >
                      <SelectTrigger
                        className={cn(
                          "bg-white border border-gray-300 focus:outline-none focus:ring-0 focus:ring-offset-0",
                          methods.formState.errors?.contentType &&
                            "border border-red-500",
                        )}
                      >
                        <SelectValue placeholder="Select Content Type" />
                      </SelectTrigger>
                      <SelectContent>
                        {downloadContentTypeLabelAndValues?.map(
                          ({ label, value }) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                    {methods.formState.errors?.contentType && (
                      <p className="text-sm text-red-500">
                        {methods.formState.errors.contentType.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="lg:col-span-1 justify-self-end">
                <div className="space-y-2">
                  <label htmlFor="image" className="block text-sm font-medium">
                    {methods.getValues("media") ? "" : "Upload"} PDF
                    <span className="text-admin-primary">*</span>
                  </label>
                  {methods.watch("media") ? (
                    <div
                      className="border border-[#000000] rounded-[12px] p-4 relative mt-2"
                      style={{ width: "200px", height: "200px" }}
                    >
                      <span className="flex items-center justify-center h-full text-red-600 font-semibold">
                        PDF
                      </span>
                      <button
                        type="button"
                        className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                        onClick={() =>
                          methods.setValue("media", undefined, {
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
                          style={{ width: "200px", height: "200px" }}
                          onClick={handleAddImage}
                        >
                          <Upload />
                        </div>
                      )}
                    </ImageUploader>
                  )}
                  {methods.formState.errors?.media && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors.media.message}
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
                        `${ROUTES.DOWNLOAD_CONTENT_MANAGEMENT}${location.search}`,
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

export default AddDownloadContent;

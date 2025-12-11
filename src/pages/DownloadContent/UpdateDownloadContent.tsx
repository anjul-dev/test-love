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
import { DownloadContentFormValuesType } from "@/types/downloadContent";
import { DownloadContentSchema } from "@/shared/lib/formSchemas/downloadContent";
import { useMutation, useQuery } from "@tanstack/react-query";
import { UpdateDownloadContentMutationConfig } from "@/shared/services/mutations/downloadContent";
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
import { DownloadContentDetailsQueryConfig } from "@/shared/services/queries/downloadContent";

/**
 * Handles the form submission for updating download content.
 * @example
 * onSubmit({ media: file, productType: 'TypeA' })
 * Navigates to the download content management page after successful submission.
 * @param {DownloadContentFormValuesType} data - The form data containing values such as media, productType, etc.
 * @returns {void} Does not return a value, instead performs a redirection and shows a toast message upon success or failure.
 * @description
 *   - Uploads a single file if provided in the form data.
 *   - Resets the form with the download content data if available.
 *   - Utilizes a mutation for updating the content asynchronously.
 *   - Sets and clears error states using toast notifications.
 */
const UpdateDownloadContent = () => {
  const uploadSingleFile = useSingleFileUpload();
  const { toast } = useToast();
  const { id } = useParams<{ id: string }>();
  const [selectedProductTypeId, setSelectedProductTypeId] = useState("");

  const methods = useForm<DownloadContentFormValuesType>({
    mode: "onChange",
    resolver: zodResolver(DownloadContentSchema),
  });
  const { mutateAsync } = useMutation(UpdateDownloadContentMutationConfig);

  const { error: downloadContentError, data: downloadContent } = useQuery(
    DownloadContentDetailsQueryConfig(id),
  );
  const { error: productTypeError, data: productTypes } = useQuery<
    ProductsType[]
  >(ProductTypesQueryConfig);

  const { error: productCategoriesError, data: productCategories } = useQuery<
    ProductCategoryType[]
  >(ProductCategoryQueryConfig(selectedProductTypeId));
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Synchronizes the provided data and updates it on the server.
   * @example
   * sync(downloadContentFormValues)
   * Redirects to download content management page upon success.
   * @param {DownloadContentFormValuesType} data - The data object containing content details.
   * @returns {Promise<void>} Executes server update and handles UI redirection.
   * @description
   *   - Handles file uploads if the media property is a File instance.
   *   - Utilizes async mutation for updating server data.
   *   - Displays toast notifications for both success and error messages.
   *   - Manages form submission state by setting and resetting feedback flags.
   */
  const onSubmit = async (data: DownloadContentFormValuesType) => {
    try {
      setSubmittingForm(true);
      const updatedData = { ...data };
      if (data.media instanceof File)
        updatedData.media = await uploadSingleFile(data.media);
      updatedData.downloadContentId = id;
      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      redirect(`${ROUTES.DOWNLOAD_CONTENT_MANAGEMENT}${location.search}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  useEffect(() => {
    if (downloadContent) {
      methods.reset(downloadContent);
      const selectedProductType = productTypes?.find(
        (type) => type.name === downloadContent.productType,
      );
      if (selectedProductType)
        setSelectedProductTypeId(selectedProductType._id);
    }
  }, [downloadContent, methods]);

  useEffect(() => {
    [downloadContentError, productTypeError, productCategoriesError].forEach(
      (err) => {
        if (err) showErrorToast(err);
      },
    );
  }, [downloadContentError, productTypeError, productCategoriesError]);

  return (
    <>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link
                to={{
                  pathname: ROUTES.DOWNLOAD_CONTENT_MANAGEMENT,
                  search: location.search,
                }}
              >
                Download Content Management
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-gray-700">
              Edit Content
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white rounded-md shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-6">Edit Content</h2>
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
                    <Select
                      onValueChange={(value) => {
                        if (!value) return;
                        methods.setValue("productType", value, {
                          shouldValidate: true,
                        });
                        methods.setValue("productCategory", undefined);
                        const selectedProductType = productTypes?.find(
                          (type) => type.name === value,
                        );
                        if (selectedProductType)
                          setSelectedProductTypeId(selectedProductType._id);
                      }}
                      value={methods.watch("productType")}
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
                        {productTypes?.map(({ name }) => (
                          <SelectItem key={name} value={name}>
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
                        if (!value) return;
                        methods.setValue("productCategory", value, {
                          shouldValidate: true,
                        });
                      }}
                      value={methods.watch("productCategory") || undefined}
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
                        if (!value) return;
                        methods.setValue("contentType", value, {
                          shouldValidate: true,
                        });
                      }}
                      value={methods.watch("contentType")}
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
              Update
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default UpdateDownloadContent;

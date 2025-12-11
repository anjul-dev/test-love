import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useToast } from "@/shared/hooks/useToast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import InputField from "@/containers/fields/InputField";
import ImageUploader from "@/containers/fields/ImageUploader.tsx";
import { Button } from "@/shared/components/UI/Button";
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
import { CmsSchema } from "@/shared/lib/formSchemas/cms";
import { CmsType, CmsFilterType, CmsFormValuesType } from "@/types/cms";
import { AddOrUpdateCmsMutationConfig } from "@/shared/services/mutations/cms";
import { Upload } from "@/shared/lib/images";
import { useEffect, useState } from "react";
import { CmsListQueryConfig } from "@/shared/services/queries/cms";
import { cn } from "@/shared/lib/helperFunctions";

type Props = {
  type: number;
  label: string;
};
/**
 * CmsComponent is a React functional component responsible for handling CMS data fetching,
 * form submission, and file uploading functionality in a UI.
 * @example
 * CmsComponent({ type: 'article', label: 'Sample PDF' })
 * <div>Form and file upload UI</div>
 * @param {Props} { type, label } - Contains the type for filtering and label for display in pdf removal dialog.
 * @returns {JSX.Element} A React component rendering a form based UI for CMS management.
 * @description
 *   - Utilizes useQueryClient for managing cache and data invalidation.
 *   - Handles file uploads conditionally when a file is present in the form data.
 *   - Resets the form using react-hook-form's methods.reset based on fetched data or error status.
 *   - Integrates useEffect hooks to manage filters and error responses dynamically.
 */
const AddUpdateCms = ({ type, label }: Props) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const uploadSingleFile = useSingleFileUpload();
  const [filters, setFilters] = useState<CmsFilterType>({
    page: 1,
    limit: 10,
    type,
  });

  const { data, error } = useQuery<ListType<CmsType>>(
    CmsListQueryConfig(filters),
  );
  const methods = useForm<CmsFormValuesType>({
    resolver: zodResolver(CmsSchema),
  });
  const { mutateAsync } = useMutation(AddOrUpdateCmsMutationConfig);
  const [submittingForm, setSubmittingForm] = useState(false);

  /**
   * Synchronizes CMS form data by uploading media files if necessary,
   * mutating the form data, and providing user feedback.
   * @example
   * sync(formData)
   * // Displays a toast if successful or an error toast if an exception occurs
   * @param {CmsFormValues} data - The data from the CMS form that needs to be synchronized.
   * @returns {void} Does not return a value.
   * @description
   *   - Employs async operations to handle file uploads and form data mutation.
   *   - Displays a toast message based on the response message to inform the user.
   *   - Invalidate the query with the key ["cms"] to refresh stale data.
   *   - Ensures form submission status is managed before and after the operation.
   */
  const onSubmit = async (data: CmsFormValuesType) => {
    try {
      setSubmittingForm(true);

      const updatedData = { ...data };

      if (updatedData.media instanceof File) {
        updatedData.media = await uploadSingleFile(updatedData.media);
      }

      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      queryClient.invalidateQueries({ queryKey: ["cms"] });
    } catch (err) {
      showErrorToast(err);
    } finally {
      setSubmittingForm(false);
    }
  };

  useEffect(() => {
    if (data?.docs.length) {
      const [{ _id, ...formData }] = data.docs;

      methods.reset({
        ...formData,
        ...(_id ? { cmsId: _id } : {}),
        type,
      });
    } else {
      methods.reset({
        title: "",
        media: undefined,
        type,
      });
    }
  }, [data, methods]);

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, type }));
  }, [type]);

  return (
    <>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white rounded-md  shadow-sm  p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className=" lg:col-span-2 space-y-8 ">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="title" className="font-medium ">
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
                  {methods.getValues("cmsId") ? "" : "Upload"} PDF
                  <span className="text-admin-primary">*</span>
                </label>
                {methods.watch("media") ? (
                  <div
                    className={cn(
                      "border border-[#000000] rounded-[12px] p-4 relative mt-2 hover:bg-gray-100 hover:shadow transition",
                      typeof methods.getValues("media") === "string"
                        ? "cursor-pointer"
                        : "",
                    )}
                    style={{ width: "200px", height: "200px" }}
                    onClick={() =>
                      typeof methods.getValues("media") === "string" &&
                      window.open(
                        methods.getValues("media") as string,
                        "_blank",
                      )
                    }
                  >
                    <span className="flex items-center justify-center h-full text-red-600 font-semibold">
                      PDF
                    </span>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <button
                          type="button"
                          className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <X size={16} className="text-red-600" />
                        </button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Are you sure you want to remove the {label} PDF ?
                          </AlertDialogTitle>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogAction
                            onClick={(e) => {
                              e.stopPropagation();
                              methods.setValue("media", undefined, {
                                shouldValidate: true,
                              });
                            }}
                          >
                            Yes
                          </AlertDialogAction>
                          <AlertDialogCancel
                            onClick={(e) => e.stopPropagation()}
                          >
                            No
                          </AlertDialogCancel>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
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
          <div className="flex justify-end gap-3 p-6  bg-white rounded-md my-[20px]">
            <Button
              type="submit"
              disabled={submittingForm}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-4"
            >
              {methods.getValues("cmsId") ? "Update" : "Add"}
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default AddUpdateCms;

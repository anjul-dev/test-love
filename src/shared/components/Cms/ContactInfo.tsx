import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/shared/hooks/useToast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import InputField from "@/containers/fields/InputField";
import { Button } from "@/shared/components/UI/Button";

import { showErrorToast } from "@/shared/lib/showToast";
import { useEffect, useState } from "react";
import { ContactInfoQueryConfig } from "@/shared/services/queries/contact";
import { ContactFormValuesType, UpdateContactInfoType } from "@/types/contact";
import { UpdateContactInfoMutationConfig } from "@/shared/services/mutations/contact";
import { ContactSchema } from "@/shared/lib/formSchemas/contact";

/**
 * Manages the form submission and validation for contact information updates.
 * @example
 * handleSubmit(data)
 * Success or Error message displayed as a toast
 * @param {ContactFormValues} data - The contact information data to be submitted.
 * @returns {void} This function does not return a value.
 * @description
 *   - Implements form validation and mutation using react-hook-form and React Query.
 *   - Displays toasts for success and error messages.
 *   - Auto-fills form fields based on fetched data and resets state upon successful submission.
 *   - Invalidate queries on successful form submission to fetch latest contact information.
 */
const ContactInfo = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [contactUsId, setContactUsId] = useState("");
  const { data, error } = useQuery<UpdateContactInfoType>(
    ContactInfoQueryConfig,
  );
  const methods = useForm<ContactFormValuesType>({
    resolver: zodResolver(ContactSchema),
  });
  const { mutateAsync, isPending } = useMutation(
    UpdateContactInfoMutationConfig,
  );

  /**
   * Updates contact information and handles the response accordingly.
   * @example
   * sync({ name: "John Doe", email: "john@example.com" })
   * // Possible toast message indicating success with response message
   * @param {ContactFormValues} data - The contact form data to be synchronized.
   * @returns {void} No return value.
   * @description
   *   - If `contactUsId` exists, it merges the ID with the provided data.
   *   - Executes an async mutation to update the contact info.
   *   - Displays a toast with the message from the response.
   *   - Invalidates queries keyed with "contactInfo" post-mutation.
   */
  const onSubmit = async (data: ContactFormValuesType) => {
    try {
      const updatedData = contactUsId ? { ...data, contactUsId } : data;

      const res = await mutateAsync(updatedData);
      toast({ title: res?.message });
      queryClient.invalidateQueries({ queryKey: ["contactInfo"] });
    } catch (err) {
      showErrorToast(err);
    }
  };

  useEffect(() => {
    if (data) {
      setContactUsId(data._id);
      methods.reset(data);
    }
  }, [data, methods]);

  useEffect(() => {
    if (error) showErrorToast(error);
  }, [error]);

  return (
    <>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <div className="bg-white rounded-md  shadow-sm  p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className=" lg:col-span-2 space-y-8 ">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="email1" className="font-medium text-sm">
                    Marketing Email{" "}
                    <span className="text-admin-primary">*</span>
                  </label>
                  <InputField
                    placeholder="Enter Marketing Email"
                    name="email1"
                    fieldCss="border border-gray-300"
                  />
                  {methods.formState.errors?.email1 && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors.email1.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className=" lg:col-span-2 space-y-8 ">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="email2" className="font-medium text-sm">
                    Sales Email <span className="text-admin-primary">*</span>
                  </label>
                  <InputField
                    placeholder="Enter Sales Email"
                    name="email2"
                    fieldCss="border border-gray-300"
                  />
                  {methods.formState.errors?.email2 && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors.email2.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className=" lg:col-span-2 space-y-8 ">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="mobileNumber" className="font-medium text-sm">
                    Contact No. <span className="text-admin-primary">*</span>
                  </label>
                  <InputField
                    placeholder="Enter Contact No."
                    name="mobileNumber"
                    fieldCss="border border-gray-300"
                  />
                  {methods.formState.errors?.mobileNumber && (
                    <p className="text-sm text-red-500">
                      {methods.formState.errors.mobileNumber.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 p-6  bg-white rounded-md my-[20px]">
            <Button
              type="submit"
              disabled={isPending}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-4"
            >
              {contactUsId ? "Update" : "Add"}
            </Button>
          </div>
        </form>
      </FormProvider>
    </>
  );
};

export default ContactInfo;

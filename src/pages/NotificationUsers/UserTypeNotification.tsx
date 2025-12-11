import { useState } from "react";
import { Button } from "@/shared/components/UI/Button";
import { useMutation } from "@tanstack/react-query";
import { cn } from "@/shared/lib/helperFunctions";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/shared/hooks/useToast";
import { NotificationSchemaUser } from "@/shared/lib/formSchemas/notificationuser";
import InputField from "@/containers/fields/InputField";
import { showErrorToast } from "@/shared/lib/showToast";
import { bannerUserTypesLabelAndValues } from "@/shared/lib/constants";
import { Checkbox } from "@/shared/components/UI/Checkbox";
import { NotificationFormValuesUserType } from "@/types/notifications";
import { SendNotificationUserMutationConfig } from "@/shared/services/mutations/notification";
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

const UserTypeNotification = () => {
  const [selectedUserType, setSelectedUserType] = useState<number | null>(1);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  const { toast } = useToast();

  const { mutateAsync } = useMutation({
    ...SendNotificationUserMutationConfig,
    onSuccess: (response) => {
      toast({ title: response?.message });
    },
    onError: (error) => {
      showErrorToast(error);
    },
  });

  const methods = useForm<NotificationFormValuesUserType>({
    mode: "onChange",
    resolver: zodResolver(NotificationSchemaUser),
    defaultValues: {
      userType: 1,
    },
  });

  const updateUserTypeSelection = (name: "userType", value: number) => {
    setSelectedUserType(value);
    methods.setValue("userType", value, { shouldValidate: true });
  };

  const handleSend = methods.handleSubmit(async (values) => {
    await mutateAsync({
      subject: values.subject,
      description: values.description,
      userType: selectedUserType,
    });
    setConfirmDialogOpen(false);
  });

  return (
    <div className={cn("rounded-md shadow-sm bg-white")}>
      <FormProvider {...methods}>
        <form>
          <div className="bg-white p-6 rounded-md shadow-sm space-y-8 ">
            {/* Subject */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="title" className="font-medium text-sm">
                  Subject <span className="text-admin-primary">*</span>
                </label>
                <InputField
                  placeholder="Enter Subject"
                  name="subject"
                  fieldCss="border border-gray-300"
                />
                {methods.formState.errors?.subject && (
                  <p className="text-sm text-red-500">
                    {methods.formState.errors.subject.message}
                  </p>
                )}
              </div>
            </div>

            {/* User Type */}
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
                      checked={selectedUserType === Number(value)}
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

            {/* Description */}
            <div className="space-y-2">
              <label
                htmlFor="description"
                className="block text-sm font-medium"
              >
                Description <span className="text-admin-primary">*</span>
              </label>
              <InputField
                placeholder="Enter Description"
                name="description"
                type="textarea"
                fieldCss="border border-gray-300 w-[725px]"
              />
              {methods.formState.errors?.description && (
                <p className="text-sm text-red-500">
                  {methods.formState.errors.description.message}
                </p>
              )}
            </div>

            {/* Alert Dialog */}
            <AlertDialog
              open={confirmDialogOpen}
              onOpenChange={setConfirmDialogOpen}
            >
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  disabled={!methods.formState.isValid}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-3"
                  onClick={() => setConfirmDialogOpen(true)}
                >
                  Send
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirm Send</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to send this notification?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogAction onClick={handleSend}>
                    Send
                  </AlertDialogAction>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </form>
      </FormProvider>
    </div>
  );
};

export default UserTypeNotification;

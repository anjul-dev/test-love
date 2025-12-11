import { useForm, FormProvider } from "react-hook-form";
import {
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/shared/components/UI/AlertDialog";
import { Upload, X } from "lucide-react";
import { cn } from "@/shared/lib/helperFunctions";
import ImageUploader from "@/containers/fields/ImageUploader.tsx";
import InputField from "@/containers/fields/InputField";

const MAX_FILE_SIZE_MB = 10;

interface PayNowFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const PayNowForm = ({ onSuccess, onCancel }: PayNowFormProps) => {
  const methods = useForm({
    mode: "onChange",
    defaultValues: { transactionId: "", invoice: null },
  });
  const {
    register,
    setValue,
    handleSubmit,
    watch,
    formState: { errors, isValid, isSubmitting },
  } = methods;
  const invoice = watch("invoice");

  //   function handleFileUpload(file: File) {
  //     if (!file) {
  //       setValue("invoice", null, { shouldValidate: true });
  //       return;
  //     }
  //     if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
  //       setValue("invoice", null, { shouldValidate: true });
  //       methods.setError("invoice", { type: "manual", message: "Maximum file size is 10MB" });
  //       return;
  //     }
  //     if (!file.name.endsWith(".pdf")) {
  //       setValue("invoice", null, { shouldValidate: true });
  //       methods.setError("invoice", { type: "manual", message: "Only PDF files allowed" });
  //       return;
  //     }
  //     setValue("invoice", file, { shouldValidate: true });
  //   }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSuccess)}
        style={{ alignItems: "flex-start" }}
        noValidate
      >
        <div>
          <label
            htmlFor="transactionId"
            className="font-medium text-sm flex flex-start mb-2"
          >
            Transaction ID<span className="text-admin-primary">*</span>
          </label>
          <InputField
            placeholder="Enter Transaction ID"
            {...register("transactionId", {
              required: "Transaction ID is required",
              minLength: { value: 3, message: "At least 3 characters" },
            })}
          />
          {errors.transactionId && (
            <span className="text-xs text-red-500 mt-1 block">
              {errors.transactionId.message}
            </span>
          )}
        </div>
        <div className="mb-6">
          <label className="font-medium text-sm block flex flex-start mb-2 mt-4">
            Upload Invoice <span className="text-red-500">*</span>
          </label>
          {!invoice ? (
            <ImageUploader
              name="invoice"
              accept=".pdf"
              allowedTypes={["application/pdf"]}
              maxSizeInMB={MAX_FILE_SIZE_MB}
              //   onFileSelect={handleFileUpload}
            >
              {(openFileDialog) => (
                <div
                  className={cn(
                    "border border-gray-300 rounded-lg p-4 flex flex-col items-start justify-center cursor-pointer hover:bg-gray-100 transition w-[220px] h-[100px]",
                    errors.invoice && "border-red-500",
                  )}
                  onClick={openFileDialog}
                  style={{ alignItems: "flex-start" }}
                >
                  <Upload className="w-8 h-8 text-gray-600 mb-1" />
                  <span className="font-bold text-left">Upload</span>
                  <span className="mt-1 text-xs text-left text-gray-500">
                    Maximum file size 10MB
                    <br />
                    Supported file format pdf
                  </span>
                </div>
              )}
            </ImageUploader>
          ) : (
            <div className="border border-gray-300 rounded p-4 relative w-[100px] h-[100px] flex items-center justify-start mt-2 bg-gray-50">
              <span className="flex items-center justify-center h-full text-red-600 font-semibold">
                PDF
              </span>
              <button
                type="button"
                className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
                onClick={() =>
                  setValue("invoice", null, { shouldValidate: true })
                }
                tabIndex={-1}
              >
                <X size={16} className="text-red-600" />
              </button>
            </div>
          )}
          {errors.invoice && (
            <span className="text-xs text-red-500 block mt-2">
              {errors.invoice.message}
            </span>
          )}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel
            type="button"
            className="border-admin-btnBorder text-[#4A4545] hover:text-red-600"
            onClick={onCancel}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-4"
            disabled={!isValid || !invoice || isSubmitting}
          >
            Upload
          </AlertDialogAction>
        </AlertDialogFooter>
      </form>
    </FormProvider>
  );
};

export default PayNowForm;

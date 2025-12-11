// utils/showErrorToast.ts

import { AxiosError } from "axios";
import { toast } from "../hooks/useToast";

const showErrorToast = (error: unknown) => {
  let message = "Something went wrong";

  const axiosError = error as AxiosError<{ message?: string }>;
  message = axiosError.response?.data?.message || axiosError.message || message;

  toast({
    title: message,
    variant: "destructive",
  });
};
export { showErrorToast };

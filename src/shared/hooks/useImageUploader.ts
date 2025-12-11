import { useFormContext } from "react-hook-form";
import { validateImageFile } from "@/shared/lib/helperFunctions";

type ImageUploaderOptions = {
  name: string;
  allowedTypes: string[];
  multiple: boolean;
  maxSizeInMB?: number;
  width?: number;
  height?: number;
};

/**
 * Validates and adds an image file to the form context if it passes all checks.
 * @example
 * validateAndAddImage(file)
 * { success: true }
 * @param {File} file - Image file intended to be uploaded.
 * @returns {Object} Returns an object with a success key indicating the operation result.
 * @description
 *   - Validates image size, type, dimensions, and checks for duplication if multiple uploads are allowed.
 *   - Sets an error in the form context when validation fails or a duplicate image is detected.
 *   - Clears previous errors related to the image field upon successful validation and addition.
 */
export const useImageUploader = ({
  name,
  allowedTypes,
  multiple,
  maxSizeInMB,
  width,
  height,
}: ImageUploaderOptions) => {
  const { setValue, getValues, setError, clearErrors } = useFormContext();

  /**
   * Uploads and processes an image file.
   * @example
   * sync(imageFile)
   * { success: true }
   * @param {File} file - The image file to be uploaded.
   * @returns {Object} Returns an object indicating the success status of the upload.
   * @description
   *   - Validates the image file before proceeding with the upload.
   *   - Handles duplicate image detection if multiple uploads are allowed.
   *   - Updates form values and error state based on validation result.
   *   - Clears existing errors after successful validation and upload.
   */
  const validateAndAddImage = async (file: File) => {
    const { isValid, error } = await validateImageFile({
      file,
      allowedTypes,
      maxSizeInMB,
      width,
      height,
    });
    if (!isValid) {
      setError(name, { message: error });
      return { success: false };
    }

    if (multiple) {
      const currentImages = getValues(name) || [];
      const isDuplicate = currentImages.some(
        (f: File) =>
          f.name === file.name &&
          f.size === file.size &&
          f.lastModified === file.lastModified,
      );

      if (isDuplicate) {
        setError(name, { message: "This image has already been uploaded" });
        return { success: false };
      }
      setValue(name, [...currentImages, file], { shouldValidate: true });
    } else {
      setValue(name, file, { shouldValidate: true });
    }

    clearErrors(name);
    return { success: true };
  };

  return { validateAndAddImage };
};

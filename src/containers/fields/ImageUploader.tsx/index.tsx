import React, { useState } from "react";
import ImageCropperDialog from "./CropperDialog";
import { useFormContext } from "react-hook-form";
import { useImageUploader } from "@/shared/hooks/useImageUploader";

type Props = {
  name: string;
  multiple?: boolean;
  accept?: string;
  allowedTypes?: string[];
  isCropper?: boolean;
  cropWidth?: number;
  cropHeight?: number;
  maxSizeInMB?: number;
  width?: number;
  height?: number;
  children?: (handleAddImage: () => void) => React.ReactNode;
};

/**
 * A component for handling image uploads with optional cropping functionality.
 * @example
 * ImageUploader({
 *   name: "profilePicture",
 *   multiple: false,
 *   accept: ".png, .jpg, .jpeg",
 *   allowedTypes: ["image/png", "image/jpeg"],
 *   isCropper: true,
 *   maxSizeInMB: 5,
 *   cropWidth: 300,
 *   cropHeight: 300,
 *   width: 800,
 *   height: 600,
 *   children: (handleAddImage) => <button onClick={handleAddImage}>Upload Image</button>
 * })
 * <ImageCropperDialog />
 * @param {Props} props - Object containing configurations for the image uploader.
 * @param {string} props.name - Name to identify the upload input.
 * @param {boolean} [props.multiple=false] - Flag to allow multiple image uploads.
 * @param {string} [props.accept=".png, .jpg, .jpeg"] - Accepted image file types.
 * @param {Array<string>} [props.allowedTypes=["image/png", "image/jpeg", "image/jpg"]] - Allowed MIME types for image files.
 * @param {boolean} [props.isCropper=false] - Flag indicating whether the image should be cropped before upload.
 * @param {number} [props.maxSizeInMB=10] - Maximum allowed image size in megabytes.
 * @param {number} [props.cropWidth=240] - Width to crop the image to.
 * @param {number} [props.cropHeight=240] - Height to crop the image to.
 * @param {number} props.width - Width constraint for the image.
 * @param {number} props.height - Height constraint for the image.
 * @param {(handleAddImage: function) => React.ReactNode} props.children - Render function that receives the `handleAddImage` function as an argument.
 * @returns {JSX.Element} A React component consisting of an upload button and optional cropping dialog.
 * @description
 *   - Utilizes the `useFormContext` hook to manage form-related state.
 *   - Invokes a dialog for cropping images when `isCropper` is true.
 *   - Uses the `useImageUploader` hook for validating and adding the image.
 *   - The `resetField` function is used to reset the field within the cropping dialog.
 */
const ImageUploader = ({
  name,
  multiple = false,
  accept = ".png, .jpg, .jpeg",
  allowedTypes = ["image/png", "image/jpeg", "image/jpg"],
  isCropper = false,
  maxSizeInMB = 10,
  cropWidth = 240,
  cropHeight = 240,
  width,
  height,
  children,
}: Props) => {
  const { resetField } = useFormContext();

  const { validateAndAddImage } = useImageUploader({
    name,
    allowedTypes,
    multiple,
    maxSizeInMB,
    width,
    height,
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showCropper, setShowCropper] = useState(false);

  /**
   * Prompts the user to select an image file and processes the selected file.
   * @example
   * imageUploader('image/png', true)
   * // Prompts user to select a PNG image and handles cropping.
   * @param {string} accept - Specifies the file type that can be selected.
   * @param {boolean} isCropper - Indicates whether the file should be cropped after selection.
   * @returns {void} Does not return a value, performs actions based on file selection.
   * @description
   *   - Creates an invisible file input element of type 'file'.
   *   - Sets the input to accept specified file types via the `accept` parameter.
   *   - Handles file selection change events to manage file processing.
   *   - Initiates file selection process by programmatically clicking the input element.
   */
  const handleAddImage = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;

    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;

      if (isCropper) {
        setSelectedFile(file);
        setShowCropper(true);
      } else {
        validateAndAddImage(file);
      }
    };

    input.click();
  };

  const handleCropComplete = (croppedFile: File) => {
    validateAndAddImage(croppedFile);
    setShowCropper(false);
    setSelectedFile(null);
  };

  return (
    <>
      {children?.(handleAddImage)}
      {isCropper && selectedFile && (
        <ImageCropperDialog
          file={selectedFile}
          open={showCropper}
          onClose={() => {
            setShowCropper(false);
            resetField(name);
          }}
          onCropComplete={handleCropComplete}
          width={cropWidth}
          height={cropHeight}
        />
      )}
    </>
  );
};

export default ImageUploader;

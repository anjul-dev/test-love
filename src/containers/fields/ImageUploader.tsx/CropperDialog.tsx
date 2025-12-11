import { Button } from "@/shared/components/UI/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/components/UI/Dialog";
import getCroppedImg from "@/shared/lib/cropImage";
import { useEffect, useState } from "react";
import type { Area } from "react-easy-crop";
import Cropper from "react-easy-crop";

type Props = {
  file: File;
  open: boolean;
  onClose: () => void;
  onCropComplete: (croppedFile: File) => void;
  width: number;
  height: number;
};

/**
 * Handles image cropping functionality within a dialog interface.
 * @example
 * (props) => <CropperDialog {...props} />
 * @param {Object} {file} - The image file to be cropped.
 * @param {boolean} {open} - Controls the visibility of the dialog.
 * @param {function} {onClose} - Callback function to handle the dialog closing event.
 * @param {function} {onCropComplete} - Callback function to handle the completion of cropping.
 * @param {number} {width} - The desired width of the cropped image.
 * @param {number} {height} - The desired height of the cropped image.
 * @returns {JSX.Element} Returns a dialog component that provides image cropping functionality.
 * @description
 *   - Uses `react-cropper` to allow the user to crop images.
 *   - Maintains internal state for crop area and zoom level adjustments.
 *   - Converts uploaded image file to base64 URL for preview and cropping.
 *   - Supports asynchronous cropping and file conversion for saving.
 */
const ImageCropperDialog = ({
  file,
  open,
  onClose,
  onCropComplete,
  width,
  height,
}: Props) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [imageSrc, setImageSrc] = useState<string>("");

  useEffect(() => {
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageSrc(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [file]);

  const handleCropComplete = (_: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  };

  /**
   * Handles image cropping and conversion to file format.
   * @example
   * sync()
   * No return value, calls onCropComplete with a cropped file.
   * @param {Blob} croppedBlob - Represents the cropped image data as a Blob object.
   * @returns {void} No return value, operations are side-effects.
   * @description
   *   - Attempts to crop the image using provided dimensions, and converts the data into a file format.
   *   - Catches errors during the cropping process and logs them.
   *   - Calls the callback function `onCropComplete` with the cropped file, if successful.
   */
  const handleCropImage = async () => {
    try {
      const croppedBlob = await getCroppedImg(
        imageSrc,
        croppedAreaPixels,
        width,
        height,
      );
      const croppedFile = new File([croppedBlob], file.name, {
        type: file.type,
      });
      onCropComplete(croppedFile);
    } catch (e) {
      console.error("Cropping failed with error:", e);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-md h-auto p-6">
        <DialogTitle>Crop Image</DialogTitle>
        <DialogDescription>Adjust the image as needed</DialogDescription>

        <div className="relative w-full h-60 bg-black rounded-md overflow-hidden mt-4">
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={width / height}
              cropShape="rect"
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={handleCropComplete}
            />
          )}
        </div>
        <div className="flex justify-center mt-10 gap-4">
          <Button
            type="button"
            onClick={onClose}
            variant="outline"
            className="bg-[#f4f4f8] border border-red-500 text-red-500 font-semibold px-8 py-3"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleCropImage}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-3"
          >
            Crop & Save
          </Button>
        </div>
        <DialogClose />
      </DialogContent>
    </Dialog>
  );
};

export default ImageCropperDialog;

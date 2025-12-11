// utils/cropImage.ts

/**
 * Crops an image to specified dimensions and returns it as a Blob.
 * @example
 * cropImage('https://example.com/image.jpg', { x: 10, y: 20, width: 100, height: 100 }, 150, 150)
 * // Returns a Promise that resolves to a Blob representing the cropped image
 * @param {string} imageSrc - The source URL of the image to be cropped.
 * @param {Object} pixelCrop - The pixel region to crop from the original image. Must have x, y, width, and height attributes.
 * @param {number} outputWidth - The desired width of the output cropped image.
 * @param {number} outputHeight - The desired height of the output cropped image.
 * @returns {Promise<Blob>} A promise that resolves to a Blob containing the cropped image.
 * @description
 *   - Uses a canvas to crop the image and scale it to the desired output dimensions.
 *   - Handles cross-origin images by setting the crossOrigin attribute to "anonymous".
 *   - Creates a Blob from the canvas which represents the cropped image.
 *   - Rejects the promise if loading or processing the image fails.
 */
const getCroppedImg = (
  imageSrc: string,
  pixelCrop: any,
  outputWidth: number,
  outputHeight: number,
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.src = imageSrc;
    image.crossOrigin = "anonymous";

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = outputWidth;
      canvas.height = outputHeight;

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        return reject("Failed to get canvas context");
      }

      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        outputWidth,
        outputHeight,
      );

      canvas.toBlob((blob) => {
        if (!blob) return reject("Failed to create blob");
        resolve(blob);
      });
    };

    image.onerror = () => reject("Failed to load image");
  });
};

export default getCroppedImg;

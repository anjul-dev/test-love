import { useMutation } from "@tanstack/react-query";
import {
  FileUploadMutationConfig,
  generatePresignedUrlMutationConfig,
} from "../services/mutations/common";

/**
 * Uploads a single file to a server and retrieves its URL.
 * @example
 * uploadSingleFile(file)
 * 'https://example.com/media/123abc-file.ext'
 * @param {File} file - The file object to be uploaded.
 * @returns {Promise<string>} The URL of the uploaded file.
 * @description
 *   - Generates a unique filename using the current timestamp and a random string.
 *   - Utilizes asynchronous mutations to handle pre-signed URL generation and file upload.
 *   - Composes the final URL using environment variables and the obtained file path.
 */
const useSingleFileUpload = () => {
  const { mutateAsync: generatePresignedUrlMutate } = useMutation(
    generatePresignedUrlMutationConfig,
  );
  const { mutateAsync: fileUploadMutate } = useMutation(
    FileUploadMutationConfig,
  );

  /**
   * Generates a unique file name, constructs a presigned upload URL, uploads the file, and returns its access URL.
   * @example
   * sync(file)
   * 'https://media.example.com/uploads/1697045994501-abc123-file.png'
   * @param {File} file - A file object to be uploaded. It should be of a valid MIME type.
   * @returns {string} The URL to access the uploaded file.
   * @description
   *   - Uses current timestamp and random string to ensure unique file naming.
   *   - Interacts with the server to obtain a presigned URL for secure file upload.
   *   - Utilizes Blob to handle the file data during the upload process.
   */
  const uploadSingleFile = async (file: File) => {
    const safeFileName = file?.name?.replace(/\s+/g, "_");
    const saferFileName = safeFileName?.replace(/[^a-zA-Z0-9._-]/g, "");
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}-${saferFileName}`;

    const {
      data: { url, filePath },
    } = await generatePresignedUrlMutate({
      fileName,
      fileType: file.type,
    });
    const fileBlob = new Blob([file], { type: file.type });
    const reqBody = {
      fileBlob,
      url,
      type: file.type,
    };
    await fileUploadMutate(reqBody);
    return import.meta.env.VITE_MEDIA_BASE_URl.concat(filePath);
  };

  return uploadSingleFile;
};

export default useSingleFileUpload;

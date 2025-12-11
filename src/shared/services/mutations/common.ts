import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

const generatePresignedUrlMutationConfig = {
  mutationKey: ["presignedUrl"],
  mutationFn: async (data: PresignedUrlDataType) => {
    const response = await axiosInstance.post(
      endPoints.common.presignedUrl,
      data,
    );
    return response.data;
  },
};

const FileUploadMutationConfig = {
  mutationKey: ["uploadFile"],
  mutationFn: async (data: FileUploadDataType) => {
    const { fileBlob, type, url } = data;
    // const response = await axiosInstance.put(
    //   url,
    //   fileBlob,
    //   {
    //     headers: { "Content-Type": type },
    //     withoutAuth: true,
    //   }
    // );
    // return response.data;
    await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": type,
      },
      mode: "cors",
      body: fileBlob,
    });
  },
};
export { generatePresignedUrlMutationConfig, FileUploadMutationConfig };

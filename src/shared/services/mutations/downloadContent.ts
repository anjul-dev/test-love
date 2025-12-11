import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import {
  DeleteDownloadContentType,
  DownloadContentFormValuesType,
} from "@/types/downloadContent";

const AddDownloadContentMutationConfig = {
  mutationKey: ["addDownloadContent"],
  mutationFn: async (data: DownloadContentFormValuesType) => {
    const response = await axiosInstance.post(
      endPoints.downloadContent.add,
      data,
    );
    return response;
  },
};

const UpdateDownloadContentMutationConfig = {
  mutationKey: ["updateDownloadContent"],
  mutationFn: async (data: any) => {
    const response = await axiosInstance.put(
      endPoints.downloadContent.update,
      data,
    );
    return response;
  },
};

const DeleteDownloadContentMutationConfig = {
  mutationKey: ["deleteDownloadContent"],
  mutationFn: async (data: DeleteDownloadContentType) => {
    const response = await axiosInstance.put(
      endPoints.downloadContent.delete,
      data,
    );
    return response;
  },
};

export {
  AddDownloadContentMutationConfig,
  UpdateDownloadContentMutationConfig,
  DeleteDownloadContentMutationConfig,
};

import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import {
  TrainingFormValuesType,
  UpdateTrainingStatusType,
} from "@/types/training";

const AddTrainingMutationConfig = {
  mutationKey: ["addTraining"],
  mutationFn: async (data: TrainingFormValuesType) => {
    const response = await axiosInstance.post(endPoints.training.add, data);
    return response;
  },
};

const UpdateTrainingMutationConfig = {
  mutationKey: ["updateTraining"],
  mutationFn: async (data: any) => {
    const response = await axiosInstance.put(endPoints.training.update, data);
    return response;
  },
};

const UpdateTrainingStatusMutationConfig = {
  mutationKey: ["updateTrainingStatus"],
  mutationFn: async (data: UpdateTrainingStatusType) => {
    const response = await axiosInstance.put(
      endPoints.training.updateStatus,
      data,
    );
    return response;
  },
};

export {
  AddTrainingMutationConfig,
  UpdateTrainingMutationConfig,
  UpdateTrainingStatusMutationConfig,
};

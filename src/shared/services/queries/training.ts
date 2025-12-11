import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { TrainingFilterType } from "@/types/training";

const TrainingListQueryConfig = (params: TrainingFilterType) => ({
  queryKey: ["trainings", params],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.training.list, {
      params,
    });
    return response.data;
  },
});

const TrainingDetailsQueryConfig = (trainingId: string | undefined) => ({
  queryKey: ["trainingDetails", trainingId],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.training.details, {
      params: { trainingId },
    });
    return response.data;
  },
  enabled: Boolean(trainingId),
  refetchOnMount: true,
});

export { TrainingListQueryConfig, TrainingDetailsQueryConfig };

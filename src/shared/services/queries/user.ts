import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

const ProfileQueryConfig = {
  queryKey: ["profile"],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.auth.getProfile);
    return response.data;
  },
};

export { ProfileQueryConfig };

import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

const RolesQueryConfig = {
  queryKey: ["roles"],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.role.list);
    return response.data;
  },
};

export { RolesQueryConfig };

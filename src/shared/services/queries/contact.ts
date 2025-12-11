import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

const ContactInfoQueryConfig = {
  queryKey: ["contactInfo"],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.common.contactInfo);
    return response.data;
  },
};

export { ContactInfoQueryConfig };

import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { decrypt } from "@/shared/lib/cookieManager";

const RefferalDataQueryConfig = () => ({
  queryKey: ["refferalData"],
  queryFn: async () => {
    const response = await axiosInstance.get(endPoints.refferal.getReferral);
    return JSON.parse(decrypt(response.data));
  },
});

export {
    RefferalDataQueryConfig
}
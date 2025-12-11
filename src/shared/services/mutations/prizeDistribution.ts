import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";

const SendMailSchemeMutationConfig = {
  mutationKey: ["sendMailScheme"],
  mutationFn: async (schemeId: string) => {
    const response = await axiosInstance.post(endPoints.scheme.sendMail, {
      rewardId: schemeId,
    });
    return response;
  },
};

export { SendMailSchemeMutationConfig };

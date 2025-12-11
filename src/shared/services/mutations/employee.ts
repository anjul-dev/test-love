import axiosInstance from "@/shared/lib/api/config";
import endPoints from "@/shared/lib/api/endpoints";
import { encrypt } from "@/shared/lib/cookieManager";
import {
  EmployeeFormValuesType,
  UpdateEmployeeStatusType,
} from "@/types/employee";

const AddEmployeeMutationConfig = {
  mutationKey: ["addEmployee"],
  mutationFn: async (data: EmployeeFormValuesType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.post(endPoints.employee.add, {
      data: encryptedData,
    });
    return response;
  },
};

const UpdateEmployeeMutationConfig = {
  mutationKey: ["updateEmployee"],
  mutationFn: async (data: any) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.put(endPoints.employee.update, {
      data: encryptedData,
    });
    return response;
  },
};

const UpdateEmployeeStatusMutationConfig = {
  mutationKey: ["updateEmployeeStatus"],
  mutationFn: async (data: UpdateEmployeeStatusType) => {
    const encryptedData = encrypt(JSON.stringify(data));
    const response = await axiosInstance.put(endPoints.employee.updateStatus, {
      data: encryptedData,
    });
    return response;
  },
};

export {
  AddEmployeeMutationConfig,
  UpdateEmployeeMutationConfig,
  UpdateEmployeeStatusMutationConfig,
};

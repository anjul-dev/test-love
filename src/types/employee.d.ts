import { EmployeeSchema } from "@/shared/lib/formSchemas/employee";

type EmployeeFormValuesType = z.infer<typeof EmployeeSchema>;

type UpdateEmployeeStatusType = {
  employeeId: string;
  status?: string;
};
type EmployeeType = {
  _id: string;
  name: string;
  countryCode: string;
  mobileNumber: string;
  email: string;
  designation: string;
  region: string;
  regionalManager: RegionalManager;
  areaOffice: string;
  areaManager: AreaManager;
  profileImage: string;
  state: string;
  status: "Active" | "Inactive";
  createdAt: string;
};

type EmployeeFilterOptionsType = FilterOptionsType & {
  role?: string;
};

type RoleBasedEmployeeFilterOptionsType = FilterType & {
  role?: string;
  isTIRole?: boolean;
  region?: string;
  employeeId?: string;
  designation?: string;
};

type PermissionType = {
  _id: string;
  task: string;
  viewAccess: boolean;
  editAccess: boolean;
};

type RoleType = {
  _id: string;
  name: string;
  permissions: Permission[];
  key: string[];
  status: "Active" | "Inactive";
  createdAt: string;
  updatedAt: string;
};

type ColumnMapType = {
  [K in keyof Employee]?: string;
};

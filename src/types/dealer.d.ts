import { DealerSchema } from "@/shared/lib/formSchemas/dealer";

type DealerFormValuesType = z.infer<typeof DealerSchema>;

type UpdateDealerStatusType = {
  dealerId: string;
  status?: string;
};

type AreaOfficeType = {
  name: string;
  areaManager: string[];
  territoryInCharge: string[];
  serviceInCharge: string[];
  index: number;
};

type RegionStateOnlyType = { name: string; _id: string };
type RegionType = {
  _id: string;
  name: string;
  areaOffice: AreaOffice[];
  states: RegionStateOnly[];
};

type ServiceHoursType = {
  from?: string;
  to?: string;
};
type DealerType = {
  _id: string;
  name: string;
  countryCode: string;
  mobileNumber: string;
  dealerCode: number;
  dealershipName: string;
  email: string;
  region: string;
  state: string;
  areaOffice: string;
  profileImage?: string;
  address1: string;
  address2?: string;
  city: string;
  pincode?: string;
  gstNumber?: string;
  serviceDays?: string[];
  serviceHours?: {
    from: string;
    to: string;
  };
  latitude: string;
  longitude: string;
  regionalManager: RegionalManager;
  areaManager: AreaManager;
  clusterName?: string;
  status: string;
  createdAt: string;
  territoryInChargeSales: RegionalManager;
  territoryInChargeService: RegionalManager;
};

type ColumnMapType = {
  [K in keyof Dealer]?: string;
};

type RetailerType = {
  _id: string;
  name: string;
  mobileNumber: string;
  email: string;
  state: string;
  city: string;
  village?: string;
  status: string;
  isEmailVerified: boolean;
  pushNotification: boolean;
  createdAt: string; // ISO date string
  profileImage: string;
  dealerId: { name: string; dealerCode: number; dealershipName: string };
  dealerCode?: string;
  state: string;
  city: string;
  region: string;
  areaOffice: string;
  approvalStatus: string;
  pincode: string;
  firmName: string;
};

type UpdateRetailerStatusType = {
  retailerId: string;
  status?: string;
};

type CustomerType = {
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
  dob: string;
  gender: string;
  address: string;
  latitude: string;
  longitude: string;
};

type CustomerDetailType = {
  id: number;
  name: string;
  phoneNumber: string;
  email: string;
  addedDate: string;
  state: string;
  cityVillage: string;
  profileImage: string;
};

type UpdateCustomerStatusType = {
  customerId: string;
  status?: string;
};

type UpdateCustomerType = "status";

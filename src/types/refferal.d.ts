export interface ReferralFormData {
  referOtherCustomer: number;
  referredByCustomer: number;
  referredByDealer: number;
  referredByAdmin: number;
  referredByRetailer: number;
  productService: number;
  inAppReview: number;
}

export interface RetailerData {
  id: string;
  serialNo: number;
  name: string;
  mobNo: string;
  email: string;
  addedOn: string;
  status: 'Activated' | 'Deactivated';
}

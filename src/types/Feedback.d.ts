type FeedbackType = {
  _id: number;
  rating: number;
  userType: number;
  description: string;
  userDeatil: {
    name: string;
    mobileNumber: string;
    email: string;
  };
  createdAt: string;
};

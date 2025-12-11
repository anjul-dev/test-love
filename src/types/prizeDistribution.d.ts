type SchemeListType = {
  createdAt: string;
  endDate: string;
  schemeName: string;
  startDate: string;
  status: string;
  _id: string;
};

type AreaOfficeListType = [
  {
    rewards: [
      {
        rewardName: string;
        count: number;
      },
    ];
    areaOffice: string;
  },
];

interface Reward {
  rewardName: string;
  count: number;
}

type AreaOfficeReward = {
  _id: string;
  areaOffice: string;
  rewards: Reward[];
};

type SchemeReward = {
  rewardName: string;
  count: number;
};

type SchemeData = {
  rewardData: SchemeReward[];
};

type Dealer = {
  _id: string;
  name: string;
  mobileNumber: string;
  issuedCodes: number;
  claimedCodes: number;
};

type PaginatedResponse<T> = {
  data: T[];
  hasMore: boolean;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit: number;
  nextPage: number | null;
  page: number;
  pagingCounter: number;
  totalDocs: number;
  totalPages: number;
};

type FilterType = {
  page: number;
  limit: number;
  sortingType: 1 | 2;
  sortingBy?: string;
};

type FilterType = {
  page: number;
  limit: number;
  search?: string;
  status?: string[];
  prize?: string;
  fromDate?: string | null;
  toDate?: string | null;
  rewardName?: string;
  sortingType?: 1 | 2;
  sortingBy?: string;
};

type Customer = {
  _id: string;
  schemeId?: string;
  rewardName: string;
  createdAt: string;
  isMailSent?: boolean;
  customerDetails?: {
    name?: string;
    mobileNumber?: string;
  };
  dealerDetails?: {
    name?: string;
  };
};

type RewardCount = {
  rewardName: string;
  count: number;
};

type PaginatedResponse<T> = {
  docs: T[];
  totalDocs: number;
  limit: number;
  page: number;
  totalPages: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  pagingCounter: number;
};

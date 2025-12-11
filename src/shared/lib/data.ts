// src/data.js

// Pie chart (downloads and registrations/logins)
export const downloadsPie = [
  { name: "West", value: 1234 },
  { name: "North", value: 1234 },
  { name: "East", value: 1234 },
  { name: "South", value: 1234 },
];

export const registrationsPie = [
  { name: "Customers", value: 1234 },
  { name: "Dealers", value: 1234 },
  { name: "Retailers", value: 1234 },
  { name: "Admins", value: 1234 },
];

// Bar charts
const randomVal = () => Math.floor(Math.random() * 800 + 100);

export const chartDays = [
  "01/07/25",
  "02/07/25",
  "03/07/25",
  "04/07/25",
  "05/07/25",
  "06/07/25",
  "07/07/25",
  "08/07/25",
  "09/07/25",
  "10/07/25",
];

export const salesEnquiries = chartDays.map((date) => ({
  date,
  Customers: randomVal(),
  Dealers: randomVal(),
  Retailers: randomVal(),
  Admins: randomVal() / 2,
}));

export const servicesEnquiries = chartDays.map((date) => ({
  date,
  Customers: randomVal(),
  Dealers: randomVal(),
  Retailers: randomVal(),
  Admins: randomVal() / 2,
}));

// Ratings
export const ratings = [
  { name: "1 Star", value: 70 },
  { name: "2 Stars", value: 75 },
  { name: "3 Stars", value: 25 },
  { name: "4 Stars", value: 95 },
  { name: "5 Stars", value: 30 },
];

export const registrationsData = {
  statusCode: 200,
  message: "Successfully.",
  data: {
    platform1: [
      {
        count: 9,
        userType: 3,
      },
      {
        count: 642,
        userType: 1,
      },
      {
        count: 70,
        userType: 4,
      },
      {
        count: 169,
        userType: 2,
      },
    ],
    platform2: [],
    all: [
      {
        count: 19,
        userType: 3,
      },
      {
        count: 612,
        userType: 1,
      },
      {
        count: 700,
        userType: 4,
      },
      {
        count: 159,
        userType: 2,
      },
    ],
  },
};

export const appDownloads = {
  statusCode: 200,
  message: "Successfully.",
  data: [
    {
      regions: [
        {
          region: "South",
          count: 283,
        },
        {
          region: "West",
          count: 123,
        },
        {
          region: "East",
          count: 170,
        },
        {
          region: "North",
          count: 293,
        },
      ],
      platform: "1",
    },
    {
      regions: [
        {
          region: "South",
          count: 283,
        },
        {
          region: "West",
          count: 123,
        },
        {
          region: "East",
          count: 170,
        },
        {
          region: "North",
          count: 293,
        },
      ],
      platform: "2",
    },
    {
      platform: "all",
      regions: [
        {
          count: 293,
          region: "North",
        },
        {
          count: 283,
          region: "South",
        },

        {
          count: 123,
          region: "West",
        },
        {
          count: 170,
          region: "East",
        },
      ],
    },
  ],
};

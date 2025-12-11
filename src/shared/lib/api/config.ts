import axios from "axios";
import { getCookie } from "@/shared/lib/cookieManager";
import { logout } from "../auth";
import { toast } from "@/shared/hooks/useToast";

const axiosInstance = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}`,
  timeout: 30000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

const UNAUTHORIZED = [401, 403];

// Add a request interceptor
axiosInstance.interceptors.request.use(
  async (config) => {
    // Do something before the request is sent
    if (!config.withoutAuth) {
      const authToken = getCookie("user");
      config.headers.Authorization = authToken
        ? `Bearer ${authToken}`
        : `Basic ${import.meta.env.VITE_BASIC_AUTH_KEY}`;
      config.headers.server_key = import.meta.env.VITE_SERVER_KEY;
    }
    return config;
  },
  (error) => {
    // Handle the error
    return Promise.reject(error);
  },
);

// Add a response interceptor
axiosInstance.interceptors.response.use(
  (response) => response?.data,
  (error) => {
    // Handle the response error
    if (error.response && UNAUTHORIZED.includes(error.response.status)) {
      // Handle unauthorized error
      toast({
        title: "Your session has expired",
        variant: "destructive",
      });
      if (!error.response?.data?.type) {
        error.response.data.message = "Your session has expired";
      }
      logout();
    }
    if (error.code === "ERR_NETWORK")
      error.message =
        "We're experiencing technical difficulties or network failure. Please try again later.";
    return Promise.reject(error);
  },
);

export default axiosInstance;

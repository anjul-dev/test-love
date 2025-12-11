import { UserLoginDetailsType } from "@/types/auth";
import { getCookie, removeCookie, setCookie } from "./cookieManager";
import { redirect } from "./navigate";
import { ROUTES } from "./routesConstants";
import { PermissionType } from "@/types/employee";

/**
 * Sets cookies and redirects the user to the dashboard.
 * @example
 * setUserSession({
 *   accessToken: 'abc123',
 *   userType: 'admin',
 *   role: ['editor', 'viewer'],
 *   designation: 'manager'
 * })
 * // Redirects user to the dashboard page
 * @param {Object} UserLoginDetails - Object containing user login details including accessToken, userType, role, and designation.
 * @returns {void} No return value, performs side effects by setting cookies and redirecting.
 * @description
 *   - Converts the role array into a JSON string before saving it as a cookie.
 *   - The function checks for the presence of a designation before saving it as a cookie.
 */
const login = ({
  accessToken,
  userType,
  role,
  designation,
}: UserLoginDetailsType) => {
  setCookie("user", accessToken);
  setCookie("userType", userType);
  setCookie("authorities", JSON.stringify(role));
  if (designation) setCookie("designation", designation);
  redirect(ROUTES.DASHBOARD);
};

const logout = () => {
  removeCookie("user");
  removeCookie("userType");
  removeCookie("authorities");
  removeCookie("designation");
  redirect(ROUTES.LOGIN);
};

const isUserLoggedIn = () => Boolean(getCookie("user"));

const getUserType = () => getCookie("userType");

const getUserDesignation = () => getCookie("designation");

const getUserAuthorities = (): PermissionType[] => {
  const authorities = getCookie("authorities");
  return authorities ? JSON.parse(authorities) : [];
};

export {
  login,
  logout,
  isUserLoggedIn,
  getUserType,
  getUserAuthorities,
  getUserDesignation,
};

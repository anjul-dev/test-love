import Cookies from "js-cookie";
import CryptoJS from "crypto-js";

const SECRET_KEY = CryptoJS.enc.Utf8.parse(
  import.meta.env.VITE_COOKIE_SECRET_KEY,
);
const INITIALIZATION_VECTOR = CryptoJS.enc.Utf8.parse(
  import.meta.env.VITE_COOKIE_INITIALIZATION_VECTOR,
);

/**
 * Encrypt a value.
 */
export const encrypt = (value: string): string => {
  return CryptoJS.AES.encrypt(value, SECRET_KEY, {
    iv: INITIALIZATION_VECTOR,
  }).toString();
};

/**
 * Decrypt a value.
 */
export const decrypt = (ciphertext: string): string => {
  const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY, {
    iv: INITIALIZATION_VECTOR,
  });
  return bytes.toString(CryptoJS.enc.Utf8);
};
/**
 * Set a cookie with additional attributes.
 * @param {string} name - Cookie name.
 * @param {string} value - Cookie value.
 * @param {CookieOptions} options - Cookie options.
 */
export const setCookie = (name: string, value: string) => {
  const encryptedValue = encrypt(value);
  Cookies.set(name, encryptedValue, {
    expires: 28, // Cookie will expire after 28 days
    sameSite: "Strict",
    secure: true,
  });
};

/**
 * Get a cookie by name.
 * @param {string} name - Cookie name.
 * @returns {string|null} - Cookie value or null if not found.
 */
export const getCookie = (name: string): string | undefined => {
  const encrypted = Cookies.get(name);
  if (!encrypted) return undefined;
  return decrypt(encrypted);
};
/**
 * Remove a cookie by name.
 * @param {string} name - Cookie name.
 */
export const removeCookie = (name: string) =>
  Cookies.remove(name, { path: "/" });

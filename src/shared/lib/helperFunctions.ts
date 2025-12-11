import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ImagePlaceholder } from "@/shared/lib/images";
import {
  ChartData,
  NameValue,
  PlatformType,
  RatingData,
  RegionData,
  userTypeMap,
} from "@/types/dashboard";
import { appDownloads, registrationsData } from "./data";

const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};

const capitalizeWords = (str: string | undefined) => {
  if (!str) return "";
  return str
    ?.split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const createEndpoints = (base: string, paths: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(paths).map(([key, path]) => [key, `${base}${path}`]),
  );

/**
 * Formats a date as a string in the format DD/MM/YYYY.
 * @example
 * dateInput('2023-10-23', true)
 * "23/10/2023"
 * @param {Date | string} dateInput - The date to be formatted, either as a Date object or a string.
 * @param {boolean} utcEquivalent - Optional flag to determine if the date should be expressed in UTC (default is true).
 * @returns {string} Formatted date string as DD/MM/YYYY.
 * @description
 *   - If no dateInput is provided, the function uses the current date.
 *   - Handles date conversion to both UTC and local time based on the utcEquivalent flag.
 *   - Pads single-digit days and months with a leading zero for consistent formatting.
 */
const formatDate = (dateInput: Date | string, utcEquivalent = true): string => {
  const date = new Date(dateInput || new Date());

  const day = String(
    utcEquivalent ? date.getUTCDate() : date.getDate(),
  ).padStart(2, "0");
  const month = String(
    (utcEquivalent ? date.getUTCMonth() : date.getMonth()) + 1,
  ).padStart(2, "0"); // Months are 0-based, so we add 1
  const year = utcEquivalent ? date.getUTCFullYear() : date.getFullYear();

  return `${day}/${month}/${year}`;
};
/**
 * Converts a date input to a formatted string in "YYYY-MM-DD".
 * @example
 * dateInput("15-12-2021")
 * "2021-12-15"
 * @example
 * dateInput(new Date())
 * "2022-01-01"
 * @param {Date | string} dateInput - The date to format; can be a Date object or a string in "DD-MM-YYYY" format.
 * @returns {string} A date string formatted as "YYYY-MM-DD".
 * @description
 *   - If the input string is incorrectly formatted, defaults to the current date for conversion.
 *   - Utilizes the `formatDate` utility function to perform the final string conversion.
 */
const formatStringDate = (dateInput: Date | string): string => {
  let date: Date;

  if (typeof dateInput === "string") {
    // Convert from "DD-MM-YYYY" to "YYYY-MM-DD"
    const [day, month, year] = dateInput.split("-");
    if (day && month && year) {
      date = new Date(`${year}-${month}-${day}`);
    } else {
      date = new Date(); // fallback
    }
  } else {
    date = new Date(dateInput);
  }
  return formatDate(date);
};

const formatDateToISO = (
  date: Date | string | undefined,
): string | undefined => {
  if (!date) return;
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-CA");
};

interface ImageValidationOptions {
  file: File;
  maxSizeInMB?: number;
  allowedTypes?: string[];
  width?: number;
  height?: number;
}

interface ImageValidationResult {
  isValid: boolean;
  error?: string;
}

function getMinutesFromTime(timeStr: string): number {
  const [time, modifier] = timeStr.split(" ");
  const [hoursStr, minutesStr] = time.split(":");
  let hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  if (modifier.toLowerCase() === "pm" && hours !== 12) hours += 12;
  if (modifier.toLowerCase() === "am" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

/**
 * Validates an image file based on type, size, and dimensions.
 * @example
 * validateImageFile({ file: myFile, maxSizeInMB: 5, allowedTypes: ["image/png"], width: 800, height: 600 })
 * Returns a promise that resolves to either { isValid: true } or { isValid: false, error: <error message> }
 * @param {File} file - The image file to be validated.
 * @param {number} maxSizeInMB - Maximum allowed file size in megabytes.
 * @param {Array<string>} allowedTypes - Allowed MIME types for the image file.
 * @param {number} width - Expected width of the image in pixels.
 * @param {number} height - Expected height of the image in pixels.
 * @returns {Promise<ImageValidationResult>} A promise resolving to the result of validation which includes validity and error message if validation fails.
 * @description
 *   - Utilizes FileReader and Image elements to verify the image's dimensions asynchronously.
 *   - Errors are resolved directly with specific messages to guide file corrections.
 *   - Ensures cross-type compatibility by accepting various image MIME types.
 *   - Efficient size checking using byte calculations converting megabytes to bytes.
 */
const validateImageFile = ({
  file,
  maxSizeInMB = 10,
  allowedTypes = ["image/png", "image/jpeg", "image/jpg"],
  width,
  height,
}: ImageValidationOptions): Promise<ImageValidationResult> =>
  new Promise((resolve) => {
    // Check file type
    if (!allowedTypes.includes(file.type)) {
      resolve({
        isValid: false,
        error: "Only PNG, JPG, or JPEG files are allowed.",
      });
    }

    // Check file size
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      resolve({
        isValid: false,
        error: `File size must be less than ${maxSizeInMB}MB`,
      });
    }

    if (width && height) {
      // Create a new image element to check width and height
      const img = new Image();
      const reader = new FileReader();

      reader.onload = () => {
        img.src = reader.result as string;
      };

      img.onload = () => {
        if (img.width !== width || img.height !== height) {
          return resolve({
            isValid: false,
            error: `Image dimensions must be ${width}px by ${height}px.`,
          });
        }
        resolve({ isValid: true });
      };

      // Handle image loading error
      img.onerror = () => {
        resolve({
          isValid: false,
          error: "The file is not a valid image.",
        });
      };

      // Read the file to trigger image loading
      reader.readAsDataURL(file);
    } else resolve({ isValid: true });
  });

const formatPrice = (price: number | string) => {
  const amount = price.toString().split(".");
  const lastThree = amount[0].slice(-3);
  const otherNumbers = amount[0].slice(0, -3);
  const formattedNumber =
    otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") +
    (otherNumbers ? "," : "") +
    lastThree;
  return amount[1] ? `${formattedNumber}.${amount[1]}` : formattedNumber;
};

const formatToPlainIndianMobile = (
  number: string | number | undefined,
): string => {
  if (!number) return "";
  const num = number.toString().replace(/\D/g, "");
  if (num.length === 10) return `+91 ${num}`;
  if (num.length === 12 && num.startsWith("91")) return `+${num}`;
  return number.toString();
};

/**
 * Exports given data to a CSV file and triggers a download.
 * @example
 * exportToCsv({ data: [{ name: "John", age: 30 }, { name: "Jane", age: 25 }], fileName: "users" });
 * // Initiates a download of 'users.csv' containing the provided data.
 * @param {Object} options - Options object containing data and filename.
 * @param {Object[]} options.data - Array of objects to be converted to CSV format.
 * @param {string} options.fileName - Name to be given to the exported CSV file.
 * @returns {void} No return value.
 * @description
 *   - Automatically creates a Blob with CSV MIME type.
 *   - Handles escaping of double quotes within data fields.
 *   - Constructs a temporary link element for download.
 *   - Cleans up the DOM by removing the link element after initiating download.
 */
const exportToCSV = <T>({ data, fileName }: CsvExportOptions<T>) => {
  const csvHeaders = Object.keys(data[0] as object).join(",");
  const csvRows = data
    .map((row) =>
      Object.values(row as object)
        .map((val) => (val ? `"${String(val).replace(/"/g, '""')}"` : "")) // Escape double quotes
        .join(","),
    )
    .join("\n");

  const csvString = `${csvHeaders}\n${csvRows}`;
  const blob = new Blob([csvString], { type: "text/csv" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName.concat(".csv"));
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const sanitizePhoneNumber = (input: string) => {
  if (input.startsWith("+")) {
    // Remove all spaces for clean processing
    const number = input.replace(/^\+\s*|\s+/g, ""); // Remove '+' and all spaces
    return number.slice(number.length > 10 ? 2 : 0); // Remove country code if present
  }

  return input.trim();
};

const normalizeUrl = (url: string): string => {
  if (!/^https?:\/\//i.test(url)) {
    return `https://${url}`;
  }
  return url;
};

const truncateWithEllipsis = (
  text?: string,
  capitalize = false,
  maxLength = 40,
): string => {
  if (!text) return "-";

  const truncated =
    text.slice(0, maxLength) + (text.length > maxLength ? "..." : "");
  return capitalize ? capitalizeWords(truncated) : truncated;
};

const extractVideoId = (url: string): string | null => {
  const regex =
    /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|user\/(?:\S+\/)?|channel\/|c\/|shorts\/)|youtu\.be\/)([\w-]{11})(?:[^\w-]|$)/;
  const match = url?.match(regex);
  return match ? match[1] : null;
};

const getYoutubeThumbnail = (url: string): string => {
  const videoId = extractVideoId(url);
  return videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : ImagePlaceholder;
};

const transformRatings = (data: RatingData[]): ChartData[] => {
  const result: ChartData[] = [];

  for (let i = 1; i <= 5; i++) {
    const entry = data.find((d) => d.rating === i);

    result.push({
      name: i === 1 ? "1 Star" : `${i} Stars`,
      Value: entry ? entry.percentage : 0,
    });
  }

  return result;
};

const mapRegions = (
  data: (typeof appDownloads)["data"],
  platform: string = "all",
): RegionData[] => {
  const platformData = data?.find((d) => d.platform === platform);

  if (!platformData) return [];
  return platformData?.regions.map((r) => ({
    name: r.region,
    value: r.count,
  }));
};

const getRegistrationsByPlatform = (
  data: (typeof registrationsData)["data"],
  platform: PlatformType,
): NameValue[] => {
  const platformData = data[platform] || [];

  return platformData.map((item) => ({
    name: userTypeMap[item.userType] || `Type ${item.userType}`,
    value: item.count,
  }));
};

export {
  cn,
  capitalizeWords,
  createEndpoints,
  formatDate,
  formatDateToISO,
  formatStringDate,
  validateImageFile,
  formatPrice,
  formatToPlainIndianMobile,
  exportToCSV,
  sanitizePhoneNumber,
  getMinutesFromTime,
  normalizeUrl,
  truncateWithEllipsis,
  extractVideoId,
  getYoutubeThumbnail,
  transformRatings,
  mapRegions,
  getRegistrationsByPlatform,
};

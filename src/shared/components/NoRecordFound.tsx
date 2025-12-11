import { FileX } from "lucide-react"; // Use a more relevant icon
import { capitalizeWords } from "../lib/helperFunctions";

/**
 * Displays a UI component indicating that no records were found.
 * @example
 * NoRecordFound({ titleSubject: "Users" })
 * <div>...</div> // Returns a UI block with message "No Users Found"
 * @param {Object} options - Options containing display settings.
 * @param {string} options.titleSubject - The subject title to be displayed in the message.
 * @returns {JSX.Element} A React component with a message indicating no records found.
 * @description
 *   - Uses `titleSubject` to customize the message displayed to the user.
 *   - Converts `titleSubject` to lowercase for consistent messaging.
 *   - The component has a predefined styling with flexbox layout and a gray background.
 */
const NoRecordsFound = ({ titleSubject = "Records" }) => {
  return (
    <div className="flex flex-col items-center justify-center h-60 bg-gray-50 px-4 rounded-md">
      <FileX className="size-12 text-gray-400 mb-3" />
      <h2 className="text-xl font-semibold text-gray-700 mb-1">
        No {capitalizeWords(titleSubject)} Found
      </h2>
      <p className="text-gray-500 text-center max-w-md">
        We couldn’t find any {titleSubject.toLowerCase()}. Try adjusting your
        filters or add new data.
      </p>
    </div>
  );
};

export default NoRecordsFound;

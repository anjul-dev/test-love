import { AlertTriangle } from "lucide-react";

/**
 * Displays a custom 404 error page with a redirect to the dashboard.
 * @example
 * renderNotFoundPage()
 * // Renders a JSX element representing 404 error page.
 * @returns {JSX.Element} Returns a React component displaying a 404 error page.
 * @description
 *   - Utilizes Tailwind CSS for styling elements with a flex layout.
 *   - Includes a clickable link that redirects the user to the homepage.
 *   - Integrates the AlertTriangle icon from an external library.
 *   - The component is expected to be used as part of a React application.
 */
const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50 px-4">
      <AlertTriangle className="size-16 text-red-500 mb-4" />
      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        404 - Page Not Found
      </h1>
      <p className="text-gray-600 mb-6 text-center max-w-md">
        Oops! The page you're looking for doesn’t exist or has been moved.
      </p>
      <a
        href="/"
        className="inline-block px-6 py-2 text-white bg-red-500 rounded-md hover:bg-red-600 transition"
      >
        Go to Dashboard
      </a>
    </div>
  );
};

export default NotFound;

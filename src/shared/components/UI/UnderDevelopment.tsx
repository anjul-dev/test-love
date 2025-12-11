import { UnderDevelopmentIcon } from "@/shared/lib/images";

/**
 * Renders an 'Under Development' icon centered in the viewport.
 * @example
 * renderUnderDevelopmentIcon()
 * Returns a JSX element with an image centered in the page.
 * @param {none} {} - This function does not take any parameters.
 * @returns {JSX.Element} The JSX element containing the 'Under Development' icon.
 * @description
 *   - Centers the image both horizontally and vertically in the viewport.
 *   - Utilizes a calculated style to adjust the height, accounting for potential fixed layout elements.
 *   - Ensures the image maintains its aspect ratio and does not exceed available width.
 */
const UnderDevelopment = () => {
  return (
    <div
      className="flex items-center justify-center"
      style={{ height: "calc(100vh - 175px)" }}
    >
      <img
        src={UnderDevelopmentIcon}
        alt="Under Development"
        className="max-w-full h-auto"
      />
    </div>
  );
};

export default UnderDevelopment;

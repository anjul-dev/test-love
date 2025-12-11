import AddUpdateCms from "@/shared/components/Cms";
import ContactInfo from "@/shared/components/Cms/ContactInfo";
import { cmsType, cmsTypeNumberToName } from "@/shared/lib/constants";
import { useState } from "react";

const tabs = [
  { key: cmsTypeNumberToName[1], label: "Price List" },
  { key: cmsTypeNumberToName[2], label: "Dealer Slab" },
  { key: cmsTypeNumberToName[3], label: "Contact Information" },
];

/**
 * Renders a CMS Management interface with tab navigation for different content types.
 * @example
 * renderCmsManagementPage()
 * <div> CMS Management interface </div>
 * @param {Array} {tabs} - An array of tab objects, each containing a `key` and `label`.
 * @returns {JSX.Element} Rendered CMS management page component with tabs.
 * @description
 *   - Uses the `useState` hook to maintain the state of the currently active tab.
 *   - Applies conditional styling to differentiate the active tab from others.
 *   - Renders specific components based on the selected tab's content type.
 *   - Ensures transition effects on tab click for enhanced UI experience.
 */
const CmsList = () => {
  const [activeTab, setActiveTab] = useState(tabs[0]);

  return (
    <div>
      <h1 className="text-lg font-bold mb-6 text-gray-800">CMS Management</h1>
      <div className="flex flex-row bg-white">
        {tabs.map(({ key, label }, index, array) => (
          <button
            key={key}
            onClick={() => setActiveTab({ key, label })}
            className={`py-4 px-8 rounded-sm  font-medium text-black focus:outline-none transition-colors duration-200
                        ${index < array.length - 1 ? " border-black" : ""}
                    ${
                      activeTab.key === key
                        ? " text-gray-800 bg-admin-primary text-white"
                        : " hover:text-gray-700"
                    }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {cmsType[activeTab.key] === cmsType["contactInformation"] ? (
          <ContactInfo />
        ) : (
          <AddUpdateCms type={cmsType[activeTab.key]} label={activeTab.label} />
        )}
      </div>
    </div>
  );
};

export default CmsList;

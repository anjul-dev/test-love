export default function Filters({ type }) {
  return (
    <div className="flex gap-2 items-center mb-2">
      {type === "downloads" && (
        <>
          <input
            className="border border-gray-300 rounded px-2 py-1 text-xs"
            placeholder="From: To Date"
          />
          <button className="ml-auto px-3 py-1 text-xs bg-red-500 text-white rounded">
            Export CSV
          </button>
        </>
      )}
      {type === "registrations" && (
        <>
          <select className="border border-gray-300 rounded px-2 py-1 text-xs">
            <option value="">Region</option>
            <option>North</option>
            <option>South</option>
          </select>
          <select className="border border-gray-300 rounded px-2 py-1 text-xs">
            <option value="">State/City</option>
            <option>Delhi</option>
            <option>Mumbai</option>
          </select>
          <input
            className="border border-gray-300 rounded px-2 py-1 text-xs"
            placeholder="From: To Date"
          />
          <button className="px-2 py-1 bg-red-500 text-white rounded text-xs">
            Export for Customers
          </button>
          <button className="px-2 py-1 bg-red-500 text-white rounded text-xs">
            Export for Dealers
          </button>
          <button className="px-2 py-1 bg-red-500 text-white rounded text-xs">
            Export for Retailers
          </button>
          <button className="px-2 py-1 bg-red-500 text-white rounded text-xs">
            Export for Admins
          </button>
        </>
      )}
      {(type === "sales" || type === "services") && (
        <>
          <input
            className="border border-gray-300 rounded px-2 py-1 text-xs"
            placeholder="From: To Date"
          />
        </>
      )}
      {type === "ratings" && (
        <>
          <select className="border border-gray-300 rounded px-2 py-1 text-xs ml-auto">
            <option>Low to High</option>
            <option>High to Low</option>
          </select>
        </>
      )}
    </div>
  );
}

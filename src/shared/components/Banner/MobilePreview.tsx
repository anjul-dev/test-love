import {
  HeaderProfileIcon,
  Logo,
  MoreIcon,
  ProductIcon,
  PromotionsIcon,
  RightIcon,
  RoundBgBell,
  TrainingIcon,
  HomeIcon,
} from "@/shared/lib/images";
// import {
//   Home,
//   ShoppingBag,
//   Gift,
//   BookOpen,
//   MoreHorizontal,
//   // HomeIcon,
// } from "lucide-react";

/**
 * Renders a mobile-preview component with a header, an image, and navigation.
 * @example
 * { previewImage: 'url/to/image' }
 * Renders a mobile device-like preview component displaying the image at the top.
 * @param {Object} previewImage - Contains the previewImage URL for rendering.
 * @returns {JSX.Element} A JSX element representing a mobile preview component.
 * @description
 *   - The component structure mimics a mobile device layout with headers and bottom navigation.
 *   - Utilizes several hard-coded CSS classes for styling purposes.
 *   - The preview image is displayed prominently at the top within specified dimensions.
 *   - Navigation links are displayed at the bottom with icons and labels.
 */
const MobilePreview = ({ previewImage }: { previewImage: string }) => (
  <div className="border rounded-[1rem] overflow-hidden w-[280px] h-[540px] mx-auto shadow-lg bg-white flex flex-col">
    {/* Phone Header */}

    <div className="flex items-center justify-between px-2 py-3 bg-white  text-xs">
      <div className="text-black font-bold">9:41 AM</div>
      <div className="bg-black size-[24px] mx-auto rounded-full"></div>
      <img src={RightIcon} />
      {/* <img src={Logo} width={50} /> */}

      {/* <div className="flex items-center gap-1">
        <BellDotIcon width={18} height={20} />
        <BatteryFull width={20} height={20} />
      </div> */}
    </div>
    <div className="flex items-center justify-between px-2 pt-0 pb-4 bg-white  text-xs">
      <img src={HeaderProfileIcon} />
      <img src={Logo} className="w-[100px]" />
      <img src={RoundBgBell} />
    </div>

    <div className="flex-1">
      {/* Image sits at the top */}
      <div className="justify-center p-1">
        <img
          src={previewImage}
          alt="Banner preview"
          className="object-fill w-[320px] h-[160px]"
          width={320}
          height={160}
        />
      </div>

      <div className="flex-1"></div>
    </div>

    {/* Bottom Navigation */}
    <div className="bg-white px-4 py-2 flex justify-between text-white text-[10px]">
      <div className="flex flex-col items-center gap-1">
        <img src={HomeIcon} className="w-[22px]" />
        <span className="font-bold text-[#8CA2B4]">Home</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <img src={ProductIcon} className="w-[22px]" />
        <span className="font-bold text-[#8CA2B4]">Products</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <img src={PromotionsIcon} className="w-[22px]" />
        <span className="font-bold text-[#8CA2B4]">Newsroom</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <img src={TrainingIcon} className="w-[22px]" />
        <span className="font-bold text-[#8CA2B4]">Explore</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <img src={MoreIcon} className="w-[22px]" />
        <span className="font-bold text-[#8CA2B4]">More</span>
      </div>
    </div>
    <div className="bg-black w-[108px] h-1 my-3 mx-auto  rounded-full"></div>
  </div>
);

export default MobilePreview;

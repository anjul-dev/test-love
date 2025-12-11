import {
  ProductFormValuesType,
  SpecificationItemFormValuesType,
} from "@/types/product";
import { Image, SquarePen, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../UI/AlertDialog";

type Props = {
  content: ProductFormValuesType;
  handleDelete?: () => void;
  handleEdit?: () => void;
  viewOnly?: boolean;
};

/**
 * Renders a specification card component that displays content information with optional edit and delete functionality.
 * @example
 * SpecificationCard({
 *   content: {
 *     image: 'path/to/image',
 *     label: 'Example Label',
 *     list: [{ label: 'Spec1', value: 'Value1' }]
 *   },
 *   handleEdit: () => console.log('Edit'),
 *   handleDelete: () => console.log('Delete'),
 *   viewOnly: false
 * })
 * <div className="size-full border border-gray-300 p-4 bg-white"> ... </div>
 * @param {object} props
 * @param {object} props.content - The content data to be displayed in the card, including image and list of specifications.
 * @param {function} props.handleEdit - Callback function to handle the edit action.
 * @param {function} props.handleDelete - Callback function to handle the delete action.
 * @param {boolean} [props.viewOnly=false] - Flag indicating whether the card should be displayed in view-only mode, disabling edit and delete options.
 * @returns {JSX.Element} The rendered specification card component.
 * @description
 *   - The component conditionally renders edit and delete buttons based on the viewOnly parameter.
 *   - Images can be provided as a URL or a Blob object.
 *   - Each specification item is displayed with its label and value in separate styled divs.
 */
const SpecificationsCard = ({
  content,
  handleEdit,
  handleDelete,
  viewOnly = false,
}: Props) => (
  <div className="size-full border border-gray-300 p-4 bg-white">
    {/* Header */}
    <div className="flex justify-between items-start mb-4">
      <div className="flex items-center space-x-2">
        <div className="p-1 border border-black rounded">
          <img
            src={
              (content.image
                ? typeof content.image === "string"
                  ? content.image
                  : URL.createObjectURL(content?.image as Blob)
                : Image) as string
            }
            className="size-5 text-red-500"
          />
        </div>
        <h2 className="text-lg font-semibold">{content.label}</h2>
      </div>
      {viewOnly ? (
        <></>
      ) : (
        <div className="flex space-x-2">
          <SquarePen
            className="size-4 text-red-500 cursor-pointer"
            onClick={() => handleEdit?.()}
          />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Trash2 className="size-4 text-red-500 cursor-pointer" />
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Are you sure you want to delete the specification?
                </AlertDialogTitle>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogAction onClick={handleDelete}>
                  Yes
                </AlertDialogAction>
                <AlertDialogCancel>No</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>

    {/* Input Grid */}
    <div className="space-y-3">
      {content.list.map(
        (item: SpecificationItemFormValuesType, index: number) => (
          <div
            className="flex gap-6 bg-[#fff] py-[8px] px-[16px] rounded-xl"
            key={`${item.label}-${index}`}
          >
            <div className="flex-1 bg-[rgba(229,231,235,0.5)] border border-gray-300 h-12 rounded-md p-2 text-sm text-gray-600 leading-[32px]">
              {item.label}
            </div>
            <div className="flex-1 bg-[rgba(229,231,235,0.5)] border border-gray-300 h-12 rounded-md p-2 text-sm text-gray-600 leading-[32px]">
              {item.value}
            </div>
          </div>
        ),
      )}
    </div>
  </div>
);

export default SpecificationsCard;

import { useFormContext, Controller, FieldValues, Path } from "react-hook-form";
import "react-quill/dist/quill.snow.css";
import QuillNoSSRWrapper from "react-quill";
import { cn } from "@/shared/lib/helperFunctions";

interface TextEditorProps<T extends FieldValues> {
  name: Path<T>; // Name of the field in the form
  placeholder?: string;
  fieldClassName?: string;
}

const formats = [
  "header",
  "font",
  "size",
  "bold",
  "italic",
  "underline",
  "strike",
  "blockquote",
  "list",
  "bullet",
  "indent",
  "link",
  "image",
  "video",
];
/**
 * Renders a customized text editor component integrating Quill with react-hook-form.
 * @example
 * CustomEditor({ name: 'content', placeholder: 'Enter your text here...' })
 * Returns a JSX component rendering the Quill text editor with specified configurations.
 * @param {TextEditorProps<T>} props - An object containing the editor configurations such as `name` and `placeholder`.
 * @returns {JSX.Element} Rendered text editor component with error handling styling.
 * @description
 *   - Utilizes react-hook-form's `Controller` to manage form state and field value updates.
 *   - Includes customization options for the Quill editor, including toolbar and clipboard modules.
 *   - Handles empty content as an edge case by transforming "<p><br></p>" into an empty string upon change.
 */
const TextEditor = <T extends FieldValues>({
  name,
  placeholder,
}: TextEditorProps<T>) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<T>();

  const modules = {
    toolbar: [
      ["bold", "italic", "underline"],
      [{ list: "ordered" }, { list: "bullet" }],
    ],
    clipboard: {
      matchVisual: false,
    },
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <QuillNoSSRWrapper
          modules={modules}
          value={field.value}
          className={cn(errors[name] ? "text-editor-invalid" : "")}
          formats={formats}
          placeholder={placeholder}
          onChange={(content: string) => {
            const updatedContent = content === "<p><br></p>" ? "" : content;
            field.onChange(updatedContent);
          }}
        />
      )}
    />
  );
};

export default TextEditor;

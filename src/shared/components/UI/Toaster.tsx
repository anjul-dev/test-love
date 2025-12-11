import { useToast } from "@/shared/hooks/useToast";
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/shared/components/UI/Toast";

/**
 * Renders a toast notification component with dynamic content.
 * @example
 * Toaster()
 * Renders multiple toast notifications based on the current toast state.
 * @returns {JSX.Element} A component wrapping multiple Toast elements inside a ToastProvider.
 * @description
 *   - Uses the useToast hook to retrieve the current toasts from the state.
 *   - Iterates over the toasts to render individual Toast components.
 *   - The Toasts are equipped with titles, descriptions, actions, and a close button.
 */
export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}

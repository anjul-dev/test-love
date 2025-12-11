import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/shared/lib/helperFunctions";
import { ButtonProps, buttonVariants } from "@/shared/components/UI/Button";

const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn("mx-auto flex w-full justify-center", className)}
    {...props}
  />
);
Pagination.displayName = "Pagination";

const PaginationContent = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<"ul">
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn("flex flex-row items-center gap-1", className)}
    {...props}
  />
));
PaginationContent.displayName = "PaginationContent";

const PaginationItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<"li">
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("", className)} {...props} />
));
PaginationItem.displayName = "PaginationItem";

type PaginationLinkProps = {
  isActive?: boolean;
  disabled?: boolean;
} & Pick<ButtonProps, "size"> &
  React.ComponentProps<"a">;

/**
 * Renders a pagination link component with customizable styles and attributes.
 * @example
 * paginationLink({ className: "custom-class", isActive: true, size: "large", disabled: false })
 * Returns an <a> element with specific styles applied.
 * @param {Object} PaginationLinkProps - Object containing properties to configure the pagination link.
 * @param {string} PaginationLinkProps.className - Optional custom class name for the link element.
 * @param {boolean} PaginationLinkProps.isActive - Indicates whether the link is active.
 * @param {string} [PaginationLinkProps.size="icon"] - Sets the size variant of the link.
 * @param {boolean} [PaginationLinkProps.disabled=false] - Applies disabled styles if true.
 * @returns {JSX.Element} An anchor (<a>) element with styles and attributes based on props.
 * @description
 *   - The link element will have 'aria-current' set to "page" if it's active.
 *   - 'aria-disabled' will be true when the link is disabled.
 *   - Props spread operator is used to include any additional attributes or event handlers.
 */
const PaginationLink = ({
  className,
  isActive,
  size = "icon",
  disabled = false,
  ...props
}: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    aria-disabled={disabled}
    className={cn(
      buttonVariants({
        variant: isActive ? "outline" : "ghost",
        size,
      }),
      isActive && "bg-primary text-white",
      disabled && "cursor-not-allowed opacity-50 pointer-events-none",
      className,
    )}
    {...props}
  />
);
PaginationLink.displayName = "PaginationLink";

/**
 * Render a PaginationLink component for navigating to the previous page
 * @example
 * renderPreviousLink("custom-class")
 * <PaginationLink aria-label="Go to previous page" size="default" className="gap-1 pl-2.5 custom-class">...</PaginationLink>
 * @param {React.ComponentProps<typeof PaginationLink>} props - Component properties including optional className.
 * @returns {JSX.Element} Returns a PaginationLink component with styling and accessibility attributes.
 * @description
 *   - Integrates `ChevronLeft` icon and "Previous" label within the link.
 *   - Merges additional classNames with predefined styling.
 *   - Utilizes children to display the icon and text when rendered.
 */
const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to previous page"
    size="default"
    className={cn("gap-1 pl-2.5", className)}
    {...props}
  >
    <ChevronLeft className="size-4" />
    <span>Previous</span>
  </PaginationLink>
);
PaginationPrevious.displayName = "PaginationPrevious";

/**
 * Renders a pagination link component with customizable class name and additional props.
 * @example
 * createPaginationLink('custom-class', { prop1: 'value1' })
 * Returns a PaginationLink React component with 'Next' text and an icon.
 * @param {string} className - Custom CSS class name for styling the pagination link.
 * @param {object} props - Additional properties passed to the PaginationLink component.
 * @returns {React.Component} A React component rendering a pagination link for navigation.
 * @description
 *   - Uses default size and gap for the pagination link styling.
 *   - Incorporates accessibility by using aria-label for navigation description.
 *   - Emphasizes customization by accepting any props applicable to PaginationLink.
 */
const PaginationNext = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to next page"
    size="default"
    className={cn("gap-1 pr-2.5", className)}
    {...props}
  >
    <span>Next</span>
    <ChevronRight className="size-4" />
  </PaginationLink>
);
PaginationNext.displayName = "PaginationNext";

/**
 * Renders a span element with a "MoreHorizontal" icon and a screen reader text.
 * @example
 * ({
 *   className: "custom-class",
 *   onClick: handleClick
 * })
 * <span>...</span>
 * @param {React.ComponentProps<"span">} props - Props for the span element including className and other attributes.
 * @returns {JSX.Element} A span JSX element with cn, MoreHorizontal, and sr-only components.
 * @description
 *   - Combines additional className prop with default styles using the `cn` function.
 *   - Uses `...props` to allow customization of the span element through additional props.
 *   - Implements `aria-hidden` to hide icon visually but still accessible via screen readers.
 *   - Includes a screen reader only text to aid accessibility navigation.
 */
const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<"span">) => (
  <span
    aria-hidden
    className={cn("flex size-9 items-center justify-center", className)}
    {...props}
  >
    <MoreHorizontal className="size-4" />
    <span className="sr-only">More pages</span>
  </span>
);
PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};

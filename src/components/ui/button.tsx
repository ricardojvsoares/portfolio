import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Printed controls: a 1px ink border with a second rule inset 2px inside it.
// The orange fill is reserved for the one action on a screen.
const buttonVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border font-body font-medium whitespace-nowrap select-none outline-offset-2 transition-[background-color,color,transform] duration-[var(--dur-short)] ease-out after:pointer-events-none after:absolute after:inset-[2px] after:rounded-[1px] after:border after:border-mark after:content-[''] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-ink bg-accent text-accent-ink hover:bg-accent-hover",
        outline: "border-ink bg-paper-hi text-ink hover:bg-paper-2",
        ghost: "border-transparent text-ink after:hidden hover:bg-paper-2",
      },
      size: {
        default: "min-h-12 px-6 text-[0.9375rem]",
        lg: "min-h-12 px-6 text-[0.9375rem]",
        sm: "min-h-11 px-4 text-sm",
        icon: "size-11 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  render,
  // Rendering a link (or any non-<button>) must opt out of native button semantics.
  nativeButton = render === undefined,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-control="button"
      className={cn(buttonVariants({ variant, size, className }))}
      render={render}
      nativeButton={nativeButton}
      {...props}
    />
  );
}

export { Button, buttonVariants };

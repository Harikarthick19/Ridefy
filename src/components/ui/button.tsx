import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--acc)]/35 disabled:pointer-events-none disabled:opacity-40 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--acc)] text-[var(--on)] hover:-translate-y-[1px] hover:shadow-[0_6px_18px_rgba(19,33,28,0.18)]",
        destructive:
          "bg-[#b42318] text-white hover:bg-[#991b13] hover:shadow-[0_6px_18px_rgba(180,35,24,0.28)]",
        outline:
          "border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:bg-[var(--soft)]",
        secondary:
          "bg-[var(--soft)] text-[var(--ink)] hover:bg-[#dad4c5]",
        ghost:
          "text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)]",
        link: "text-[var(--acc)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 py-2",
        sm: "h-9 px-4 text-xs",
        lg: "h-[50px] px-6 text-[15px]",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

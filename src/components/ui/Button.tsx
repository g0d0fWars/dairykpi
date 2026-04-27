import { cva, type VariantProps } from "class-variance-authority";
import {
  cloneElement,
  isValidElement,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/shared/lib/class-names";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center gap-2 rounded-xl text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-emerald-900 text-[#f8f3ea] shadow-md shadow-emerald-950/15 hover:bg-emerald-800",
        ghost: "bg-transparent text-emerald-950 hover:bg-emerald-950/6",
        outline:
          "border border-stone-300 bg-[#fffdf8] text-stone-900 hover:border-emerald-900/40 hover:bg-emerald-50",
      },
      size: {
        default: "h-11 px-4 py-2",
        sm: "h-9 px-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: false;
    children: ReactNode;
  };

type AnchorButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  VariantProps<typeof buttonVariants> & {
    asChild: true;
    children: ReactElement<AnchorHTMLAttributes<HTMLAnchorElement>>;
  };

export function Button(props: ButtonProps | AnchorButtonProps) {
  if (props.asChild) {
    const { asChild: _asChild, className, variant, size, children, ...anchorProps } = props;

    if (!isValidElement<AnchorHTMLAttributes<HTMLAnchorElement>>(children)) {
      throw new Error("Button with asChild expects a single React element child.");
    }

    return cloneElement(children, {
      ...anchorProps,
      className: cn(buttonVariants({ variant, size }), className, children.props.className),
    });
  }

  const { className, variant, size, children, type = "button", ...buttonProps } = props;
  return (
    <button className={cn(buttonVariants({ variant, size }), className)} type={type} {...buttonProps}>
      {children}
    </button>
  );
}

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "green" | "blue" | "danger" | "secondary";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-(--color-primary) text-white shadow-[0_4px_0_0_var(--color-primary-edge)] active:shadow-[0_1px_0_0_var(--color-primary-edge)] focus-visible:outline-(--color-primary)",
  green:
    "bg-(--color-green) text-white shadow-[0_4px_0_0_var(--color-green-edge)] active:shadow-[0_1px_0_0_var(--color-green-edge)] focus-visible:outline-(--color-green)",
  blue: "bg-(--color-blue) text-white shadow-[0_4px_0_0_var(--color-blue-edge)] active:shadow-[0_1px_0_0_var(--color-blue-edge)] focus-visible:outline-(--color-blue)",
  danger:
    "bg-(--color-danger) text-white shadow-[0_4px_0_0_var(--color-danger-edge)] active:shadow-[0_1px_0_0_var(--color-danger-edge)] focus-visible:outline-(--color-danger)",
  secondary:
    "bg-(--color-surface) text-(--color-text) border-2 border-(--color-border) shadow-[0_4px_0_0_var(--color-border)] active:shadow-[0_1px_0_0_var(--color-border)] focus-visible:outline-(--color-primary)",
};

const SIZES: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-6 text-base",
  lg: "h-14 px-8 text-lg",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl font-extrabold uppercase tracking-wide transition-all duration-100 select-none active:translate-y-[3px] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

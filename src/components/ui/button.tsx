import type { ComponentProps } from "preact";
import { cn } from "@/lib/utils";

interface ButtonProps extends Omit<ComponentProps<"button">, "className" | "size"> {
  className?: string;
  variant?: "primary" | "outline" | "ghost";
  size?: "small" | "icon";
}

export function Button({ className, variant = "primary", size, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={cn("button", `button--${variant}`, size && `button--${size}`, className)}
      {...props}
    />
  );
}

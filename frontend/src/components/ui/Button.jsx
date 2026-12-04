import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export function Button({ className, variant = "primary", ...props }) {
  return (
    <button
      className={twMerge(
        clsx("button", variant === "secondary" && "secondary", className),
      )}
      {...props}
    />
  );
}

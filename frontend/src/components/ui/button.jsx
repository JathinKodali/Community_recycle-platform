import { cn } from "../../lib/utils";

export function Button({ className, variant = "default", ...props }) {
  const variants = {
    default: "bg-brand-500 hover:bg-brand-600 text-white border-brand-500",
    outline: "bg-white hover:bg-brand-50 text-brand-600 border-brand-500",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-700 border-transparent"
  };

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

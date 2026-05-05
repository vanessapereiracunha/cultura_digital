import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "danger" | "fill" | "transparent" | "border";
  size?: "sm" | "md" | "lg" | "icon";
  icon?: ReactNode;
  loading?: boolean;
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  loading,
  className = "",
  disabled,
  ...props
}: ButtonProps) {

  const variantMap: Record<string, string> = {
    fill: "primary",
    transparent: "ghost",
    border: "outline",
    primary: "primary",
    outline: "outline",
    ghost: "ghost",
    danger: "danger"
  };

  const activeVariant = variantMap[variant] || "primary";

  const baseStyles = "inline-flex items-center justify-center rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 disabled:opacity-50 disabled:pointer-events-none";

  const variants = {
    primary: "bg-deep-blue text-white hover:bg-deep-blue/90 focus-visible:ring-deep-blue/40 shadow-md dark:bg-deep-blue dark:hover:bg-deep-blue/90",
    outline: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 focus-visible:ring-slate-300 dark:border-white/15 dark:bg-white/5 dark:text-slate-50 dark:hover:border-deep-blue/60",
    ghost: "text-slate-700 hover:bg-slate-100 focus-visible:ring-slate-200 dark:text-slate-200 dark:hover:bg-white/5 dark:focus-visible:ring-white/20",
    danger: "bg-rose-600 text-white hover:bg-rose-500 focus-visible:ring-rose-400 shadow-md dark:shadow-rose-900/30",
  };

  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-10 px-4 py-2 text-sm",
    lg: "h-12 px-8 text-base",
    icon: "h-10 w-10 p-2",
  };

  const computedSize = (className.includes("circle") || !children) ? "icon" : size;

  return (
    <button
      className={`${baseStyles} ${variants[activeVariant as keyof typeof variants]} ${sizes[computedSize]} ${className}`}
      disabled={loading || disabled}
      {...props}
    >
      {loading ? (
        <span className={`inline-flex items-center justify-center ${children ? "mr-2" : ""}`} aria-label="Carregando">
          <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current/40 border-t-current" />
        </span>
      ) : icon ? (
        <span className={children ? "mr-2" : ""}>{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
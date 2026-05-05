import type { ButtonHTMLAttributes, ReactNode } from "react";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export default function PrimaryButton({ children, ...props }: PrimaryButtonProps) {
  return (
    <button
      {...props}
      className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-deep-blue hover:bg-deep-blue/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-deep-blue transition-all duration-200 ${
        props.disabled ? "disabled:opacity-50 disabled:cursor-not-allowed" : ""
      } ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
}
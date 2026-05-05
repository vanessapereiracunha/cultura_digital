import { Link } from "react-router-dom";

interface SuccessStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  actionTo?: string;
}

export default function SuccessState({
  title,
  message,
  actionLabel,
  actionTo,
}: SuccessStateProps) {
  return (
    <div className="text-center space-y-6">
      <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-green-100">
        <span className="material-symbols-outlined text-4xl text-green-600">
          check_circle
        </span>
      </div>
      <div>
        <h2 className="text-2xl font-bold text-deep-blue">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">{message}</p>
      </div>
      {actionLabel && actionTo ? (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-2 text-sm font-medium text-deep-blue hover:text-primary transition-colors"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
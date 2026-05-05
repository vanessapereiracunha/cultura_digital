import { useNavigate } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path?: string;
  isActive?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  const navigate = useNavigate();

  return (
    <div className="mb-2 flex items-center gap-2 text-sm text-slate-600">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          {item.path ? (
            <button
              onClick={() => navigate(item.path!)}
              className="font-medium text-slate-600 hover:text-deep-blue transition-colors"
            >
              {item.label}
            </button>
          ) : (
            <span className="font-medium text-slate-600">{item.label}</span>
          )}
          {index < items.length - 1 && (
            <span className="material-symbols-outlined text-sm">chevron_right</span>
          )}
        </div>
      ))}
    </div>
  );
}
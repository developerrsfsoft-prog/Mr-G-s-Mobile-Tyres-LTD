import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items, light = false }: { items: BreadcrumbItem[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
        <li>
          <Link
            to="/"
            className={`inline-flex items-center gap-1 transition ${
              light ? 'text-slate-300 hover:text-white' : 'text-slate-500 hover:text-brand-charcoal'
            }`}
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            <ChevronRight className={`h-3.5 w-3.5 ${light ? 'text-slate-500' : 'text-slate-400'}`} />
            {item.to ? (
              <Link
                to={item.to}
                className={`transition ${
                  light ? 'text-slate-300 hover:text-white' : 'text-slate-500 hover:text-brand-charcoal'
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <span className={light ? 'text-white' : 'font-semibold text-brand-charcoal'}>{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

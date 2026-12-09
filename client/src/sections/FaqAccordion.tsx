import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface AccordionItem {
  id?: number | string;
  question: string;
  answer: string;
  category?: string;
}

export function FaqAccordion({ items }: { items: AccordionItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (!items.length) return null;

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-card">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.id ?? `${item.question}-${idx}`} className="p-5 sm:p-6">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-start justify-between gap-4 text-left"
            >
              <div>
                {item.category && (
                  <span className="mb-1 inline-block text-xs font-bold uppercase tracking-wider text-brand-red">
                    {item.category}
                  </span>
                )}
                <h3 className="font-sans text-base font-bold text-brand-charcoal sm:text-lg">
                  {item.question}
                </h3>
              </div>
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                  isOpen
                    ? 'border-brand-red bg-brand-red text-brand-charcoal'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </span>
            </button>
            {isOpen && (
              <div className="mt-3 pr-10 text-sm leading-relaxed text-slate-600 sm:text-base">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

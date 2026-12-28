import type { AccountCategory } from '../../types/auth';
import { AdminShieldIcon, SchoolIcon } from '../ui/Icons';

interface AccountCategorySelectorProps {
  selectedCategory: AccountCategory | null;
  error?: string;
  onSelect: (category: AccountCategory) => void;
}

const categories: {
  id: AccountCategory;
  label: string;
  description: string;
  icon: typeof SchoolIcon;
}[] = [
  {
    id: 'student',
    label: 'Student',
    description: 'Explore colleges, submit inquiries & track counseling',
    icon: SchoolIcon,
  },
  {
    id: 'admin',
    label: 'Admin',
    description: 'Manage student accounts, inquiries & college listings',
    icon: AdminShieldIcon,
  },
];

export function AccountCategorySelector({
  selectedCategory,
  error,
  onSelect,
}: AccountCategorySelectorProps) {
  const pillText =
    selectedCategory === 'student'
      ? 'Student Selected'
      : selectedCategory === 'admin'
        ? 'Admin Selected'
        : 'Not selected';

  const pillClasses = selectedCategory
    ? 'font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary transition-colors duration-state-change'
    : 'font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant transition-colors duration-state-change';

  return (
    <div className="flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-md text-light-on-surface">
          1. Choose Account Category
        </span>
        <span className={pillClasses}>{pillText}</span>
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
        role="radiogroup"
        aria-label="Account Category"
      >
        {categories.map(({ id, label, description, icon: Icon }) => {
          const isSelected = selectedCategory === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(id)}
              className={`text-left p-gutter-md rounded-md flex flex-col gap-gutter-xs cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                isSelected
                  ? 'bg-light-surface-container-lowest border-2 border-light-primary shadow-[0_2px_10px_rgba(50,21,29,0.06)]'
                  : 'bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <div className="flex items-center justify-between gap-gutter-sm w-full">
                <div className="w-9 h-9 rounded bg-light-primary/10 text-light-primary flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                {isSelected && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm">
                    Selected
                  </span>
                )}
              </div>
              <span className="font-title text-title-md text-light-on-surface mt-1">
                {label}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {description}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="font-body text-body-sm text-light-error">
          {error}
        </p>
      )}
    </div>
  );
}

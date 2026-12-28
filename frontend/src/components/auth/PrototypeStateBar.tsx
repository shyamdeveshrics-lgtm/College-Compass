import type { PrototypeState } from '../../types/auth';

interface PrototypeStateBarProps {
  activeState: PrototypeState | null;
  onSelectState: (state: PrototypeState) => void;
}

const states: { id: PrototypeState; label: string }[] = [
  { id: 'default', label: 'Default' },
  { id: 'student', label: 'Student Selected' },
  { id: 'admin', label: 'Admin Selected' },
  { id: 'empty', label: 'Empty Fields' },
  { id: 'invalid', label: 'Invalid Credentials' },
  { id: 'mismatch', label: 'Wrong Category' },
  { id: 'loading', label: 'Loading' },
  { id: 'success', label: 'Success' },
  { id: 'logout', label: 'Logout Notice' },
];

export function PrototypeStateBar({
  activeState,
  onSelectState,
}: PrototypeStateBarProps) {
  return (
    <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-md text-light-on-surface">
          Prototype State Preview
        </span>
        <span className="font-label text-label-sm text-light-on-surface-variant">
          Test all authentication states
        </span>
      </div>
      <div className="flex flex-wrap gap-gutter-xs">
        {states.map(({ id, label }) => {
          const isActive = activeState === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectState(id)}
              aria-pressed={isActive}
              className={`px-2.5 py-1 rounded border font-label text-label-sm cursor-pointer transition-colors duration-state-change ${
                isActive
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { dateOffsetStr } from '../utils';

const OPTIONS = [
  { label: 'Today', days: 0 },
  { label: 'Tomorrow', days: 1 },
  { label: 'Next week', days: 7 },
];

// One-tap due dates. Tapping the selected chip again clears the date.
export default function DueChips({ value, onChange }) {
  return (
    <div className="chips" role="group" aria-label="Quick due date">
      {OPTIONS.map(({ label, days }) => {
        const day = dateOffsetStr(days);
        const on = value === day;
        return (
          <button
            type="button"
            key={label}
            className={`chip ${on ? 'active' : ''}`}
            aria-pressed={on}
            onClick={() => onChange(on ? '' : day)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

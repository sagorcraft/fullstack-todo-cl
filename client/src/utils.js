export const PRIORITIES = ['low', 'medium', 'high'];
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

// Local date as YYYY-MM-DD, `days` days from today
export const dateOffsetStr = (days = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Today's local date as YYYY-MM-DD
export const todayStr = () => dateOffsetStr(0);

// dueDate comes back as an ISO string at UTC midnight -> YYYY-MM-DD
export const toDateInput = (iso) => (iso ? iso.slice(0, 10) : '');

export const formatDue = (iso) => {
  const day = toDateInput(iso);
  const today = todayStr();
  if (day === today) return 'Today';
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  // within the coming week a weekday name is easier to read than a date ("Friday")
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const diff = Math.round((date - startOfToday) / 86400000);
  if (diff >= 2 && diff <= 6) return date.toLocaleDateString(undefined, { weekday: 'long' });
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    ...(y !== new Date().getFullYear() && { year: 'numeric' }),
  });
};

export const isOverdue = (todo) =>
  !todo.completed && todo.dueDate && toDateInput(todo.dueDate) < todayStr();

export const SORTS = {
  manual: {
    label: 'My order',
    fn: (a, b) => (a.order ?? 0) - (b.order ?? 0) || b.createdAt.localeCompare(a.createdAt),
  },
  newest: { label: 'Newest', fn: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  due: {
    label: 'Due date',
    // todos without a due date go last
    fn: (a, b) => {
      if (!a.dueDate) return b.dueDate ? 1 : 0;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    },
  },
  priority: {
    label: 'Priority',
    fn: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
  },
};

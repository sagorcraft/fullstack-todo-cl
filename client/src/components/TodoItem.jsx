import { useState } from 'react';
import { PRIORITIES, formatDue, isOverdue, toDateInput } from '../utils';
import DueChips from './DueChips';
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, CrossIcon, EditIcon } from './Icons';

// Little confetti burst around the checkbox when a todo is ticked off
const CONFETTI = ['#feca57', '#1dd1a1', '#48dbfb', '#ff6b9d', '#ff9f43', '#54a0ff', '#a29bfe', '#fd79a8'].map(
  (c, i) => {
    const angle = (i / 8) * Math.PI * 2;
    return { c, x: Math.round(Math.cos(angle) * 22), y: Math.round(Math.sin(angle) * 22) };
  },
);

export default function TodoItem({ todo, onUpdate, onDelete, onMove, isFirst, isLast, isNew, dragHandlers, dragState }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [celebrate, setCelebrate] = useState(false);

  const startEdit = () => {
    setDraft({
      title: todo.title,
      priority: todo.priority,
      dueDate: toDateInput(todo.dueDate),
    });
    setEditing(true);
  };

  const cancel = () => setEditing(false);

  const save = async () => {
    const title = draft.title.trim();
    if (!title) return cancel();
    const changes = {};
    if (title !== todo.title) changes.title = title;
    if (draft.priority !== todo.priority) changes.priority = draft.priority;
    if (draft.dueDate !== toDateInput(todo.dueDate)) changes.dueDate = draft.dueDate || null;
    if (Object.keys(changes).length === 0) return cancel();
    if (await onUpdate(todo._id, changes)) cancel();
  };

  const update = (e) => setDraft({ ...draft, [e.target.name]: e.target.value });

  const handleKey = (e) => {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') cancel();
  };

  if (editing) {
    return (
      <li className="todo-item editing">
        <div className="row">
          <span className="circle" aria-hidden="true" />
          <input
            className="edit-input"
            name="title"
            value={draft.title}
            onChange={update}
            onKeyDown={handleKey}
            maxLength={200}
            aria-label="Todo title"
            autoFocus
          />
        </div>
        <DueChips value={draft.dueDate} onChange={(dueDate) => setDraft({ ...draft, dueDate })} />
        <div className="create-options">
          <select name="priority" value={draft.priority} onChange={update} aria-label="Priority">
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p[0].toUpperCase() + p.slice(1)} priority
              </option>
            ))}
          </select>
          <input
            name="dueDate"
            type="date"
            value={draft.dueDate}
            onChange={update}
            onKeyDown={handleKey}
            aria-label="Due date"
          />
          <button className="btn-ghost" onClick={cancel}>Cancel</button>
          <button className="btn-add" onClick={save}>Save</button>
        </div>
      </li>
    );
  }

  const overdue = isOverdue(todo);

  return (
    <li
      className={`todo-item ${todo.completed ? 'done' : ''} ${dragState} ${dragHandlers ? 'draggable' : ''} ${isNew ? 'enter' : ''}`}
      {...dragHandlers}
    >
      <button
        className={`check ${todo.completed ? 'checked' : ''} ${celebrate ? 'pop' : ''}`}
        role="checkbox"
        aria-checked={todo.completed}
        aria-label={todo.completed ? 'Mark as not done' : 'Mark as done'}
        onClick={() => {
          if (!todo.completed) {
            setCelebrate(true);
            setTimeout(() => setCelebrate(false), 800);
          }
          onUpdate(todo._id, { completed: !todo.completed });
        }}
      >
        {todo.completed && <CheckIcon />}
        {celebrate && (
          <span className="confetti" aria-hidden="true">
            {CONFETTI.map((p, i) => (
              <i key={i} style={{ '--c': p.c, '--x': `${p.x}px`, '--y': `${p.y}px` }} />
            ))}
          </span>
        )}
      </button>
      <div className="body" onDoubleClick={startEdit} title="Double-click to edit">
        <span className="title">{todo.title}</span>
        <div className="meta">
          <span className={`badge ${todo.priority}`}>{todo.priority}</span>
          {todo.dueDate && (
            <span className={`due ${overdue ? 'overdue' : ''}`}>
              {overdue ? 'Overdue · ' : 'Due '}
              {formatDue(todo.dueDate)}
            </span>
          )}
        </div>
      </div>
      {onMove && (
        <div className="move">
          <button className="icon" onClick={() => onMove(todo._id, -1)} disabled={isFirst} aria-label="Move up" title="Move up">
            <ArrowUpIcon />
          </button>
          <button className="icon" onClick={() => onMove(todo._id, 1)} disabled={isLast} aria-label="Move down" title="Move down">
            <ArrowDownIcon />
          </button>
        </div>
      )}
      <button className="icon" onClick={startEdit} aria-label="Edit" title="Edit">
        <EditIcon />
      </button>
      <button className="icon" onClick={() => onDelete(todo._id)} aria-label="Delete" title="Delete">
        <CrossIcon size={16} />
      </button>
    </li>
  );
}

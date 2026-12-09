import { useRef, useState } from 'react';
import { PRIORITIES } from '../utils';
import Mascot from './Mascot';
import DueChips from './DueChips';

const EMPTY = { title: '', priority: 'medium', dueDate: '' };

export default function TodoForm({ onAdd }) {
  const [form, setForm] = useState(EMPTY);
  const [hint, setHint] = useState(false);
  const titleRef = useRef(null);

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (e.target.name === 'title') setHint(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title) {
      // Instead of a greyed-out dead button: point at the box that needs text
      setHint(true);
      titleRef.current?.focus();
      return;
    }
    const ok = await onAdd({ ...form, title, dueDate: form.dueDate || null });
    if (ok) setForm(EMPTY);
  };

  return (
    <form className="card create" onSubmit={handleSubmit}>
      <Mascot />
      <div className="row">
        <span className="circle" aria-hidden="true" />
        <input
          ref={titleRef}
          className="create-input"
          name="title"
          value={form.title}
          onChange={update}
          placeholder="Create a new todo…"
          maxLength={200}
          aria-label="New todo"
          aria-invalid={hint}
          autoFocus
        />
      </div>
      {hint && (
        <p className="create-hint" role="alert">
          Write what you need to do first, then press Add.
        </p>
      )}
      <DueChips value={form.dueDate} onChange={(dueDate) => setForm({ ...form, dueDate })} />
      <div className="create-options">
        <select name="priority" value={form.priority} onChange={update} aria-label="Priority">
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p[0].toUpperCase() + p.slice(1)} priority
            </option>
          ))}
        </select>
        <input
          name="dueDate"
          type="date"
          value={form.dueDate}
          onChange={update}
          aria-label="Due date"
        />
        <button type="submit" className="btn-add">
          Add
        </button>
      </div>
    </form>
  );
}

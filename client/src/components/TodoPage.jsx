import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import TodoForm from './TodoForm';
import TodoItem from './TodoItem';
import { SORTS } from '../utils';
import Header from './Header';
import Toast from './Toast';
import EmptyState from './EmptyState';

const UNDO_MS = 5000; // how long a delete can be undone

const FILTERS = {
  all: () => true,
  active: (t) => !t.completed,
  completed: (t) => t.completed,
};

export default function TodoPage() {
  const { user, logout } = useAuth();
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('manual');
  const [drag, setDrag] = useState({ id: null, over: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [justAdded, setJustAdded] = useState(null);
  const [toast, setToast] = useState(null);
  // Deletes are held back for UNDO_MS so they can be undone, then sent to the server
  const pending = useRef(null);

  const fetchTodos = () =>
    api
      .getAll()
      .then(setTodos)
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    fetchTodos();
  }, []);

  const retry = () => {
    setLoading(true);
    setLoadError('');
    fetchTodos();
  };

  // Action errors fade away by themselves (they can also be dismissed)
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(''), 6000);
    return () => clearTimeout(t);
  }, [error]);

  const run = async (fn) => {
    setError('');
    try {
      await fn();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  };

  const addTodo = (data) =>
    run(async () => {
      const todo = await api.create(data);
      setTodos((prev) => [todo, ...prev]);
      // make sure the new todo is actually visible
      setSearch('');
      if (filter === 'completed') setFilter('all');
      setJustAdded(todo._id);
      setTimeout(() => setJustAdded(null), 1000);
    });

  const updateTodo = (id, updates) =>
    run(async () => {
      const updated = await api.update(id, updates);
      setTodos((prev) => prev.map((t) => (t._id === id ? updated : t)));
    });

  // Send the held-back delete(s) to the server now
  const commitPending = () => {
    const p = pending.current;
    if (!p) return;
    clearTimeout(p.timer);
    pending.current = null;
    setToast(null);
    Promise.all(p.removed.map((t) => api.remove(t._id))).catch((e) => {
      setError(e.message);
      api.getAll().then(setTodos).catch(() => {});
    });
  };

  // Hide todos right away, delete for real after the undo window
  const removeWithUndo = (removed, message) => {
    if (removed.length === 0) return;
    commitPending(); // a newer delete finalises the older one
    const ids = new Set(removed.map((t) => t._id));
    setTodos((prev) => prev.filter((t) => !ids.has(t._id)));
    pending.current = { removed, timer: setTimeout(commitPending, UNDO_MS) };
    setToast({ id: Date.now(), message });
  };

  const undoDelete = () => {
    const p = pending.current;
    if (!p) return;
    clearTimeout(p.timer);
    pending.current = null;
    setToast(null);
    setTodos((prev) => [...prev, ...p.removed]);
  };

  // Leaving the page (logout, closing the tab) must not lose a pending delete
  useEffect(() => {
    window.addEventListener('pagehide', commitPending);
    return () => {
      window.removeEventListener('pagehide', commitPending);
      commitPending();
    };
  }, []);

  const deleteTodo = (id) => {
    const todo = todos.find((t) => t._id === id);
    if (todo) removeWithUndo([todo], 'Todo deleted');
  };

  const clearCompleted = () => {
    const done = todos.filter((t) => t.completed);
    removeWithUndo(done, `${done.length} completed todo${done.length !== 1 ? 's' : ''} cleared`);
  };

  const query = search.trim().toLowerCase();
  const visible = todos
    .filter(FILTERS[filter])
    .filter((t) => !query || t.title.toLowerCase().includes(query))
    .sort(SORTS[sort].fn);
  // Drag-and-drop only makes sense when the list shows the manual order
  const canDrag = sort === 'manual';

  const moveTodo = (fromId, toId) => {
    if (!fromId || !toId || fromId === toId) return;
    const ids = visible.map((t) => t._id);
    ids.splice(ids.indexOf(toId), 0, ids.splice(ids.indexOf(fromId), 1)[0]);

    // Slot the reordered visible todos back into the full list, so hidden
    // (filtered/searched-out) todos keep their positions
    const visibleSet = new Set(ids);
    let k = 0;
    const fullIds = [...todos]
      .sort(SORTS.manual.fn)
      .map((t) => (visibleSet.has(t._id) ? ids[k++] : t._id));

    const previous = todos;
    setTodos(todos.map((t) => ({ ...t, order: fullIds.indexOf(t._id) })));
    run(() => api.reorder(fullIds)).then((ok) => !ok && setTodos(previous));
  };

  // Arrow buttons: move one step up/down among the todos currently shown
  const moveByStep = (id, step) => {
    const i = visible.findIndex((t) => t._id === id);
    const target = visible[i + step];
    if (target) moveTodo(id, target._id);
  };

  const dragHandlers = (id) =>
    canDrag && {
      draggable: true,
      onDragStart: (e) => {
        e.dataTransfer.effectAllowed = 'move';
        setDrag({ id, over: null });
      },
      onDragOver: (e) => {
        e.preventDefault();
        if (drag.over !== id) setDrag((d) => ({ ...d, over: id }));
      },
      onDrop: (e) => {
        e.preventDefault();
        moveTodo(drag.id, id);
        setDrag({ id: null, over: null });
      },
      onDragEnd: () => setDrag({ id: null, over: null }),
    };

  // Show the drop line on the side the dragged todo will land
  const dragState = (id) => {
    if (!drag.id) return '';
    if (drag.id === id) return 'dragging';
    if (drag.over !== id) return '';
    const ids = visible.map((t) => t._id);
    return ids.indexOf(drag.id) < ids.indexOf(id) ? 'over-below' : 'over-above';
  };

  const activeCount = todos.filter((t) => !t.completed).length;
  const hasCompleted = todos.some((t) => t.completed);

  const counts = { all: todos.length, active: activeCount, completed: todos.length - activeCount };

  const filters = (className) => (
    <div className={`filters ${className}`}>
      {Object.keys(FILTERS).map((f) => (
        <button
          key={f}
          className={filter === f ? 'active' : ''}
          aria-pressed={filter === f}
          onClick={() => setFilter(f)}
        >
          {f[0].toUpperCase() + f.slice(1)} ({counts[f]})
        </button>
      ))}
    </div>
  );

  return (
    <>
      <Header user={user} onLogout={logout} />
      <TodoForm onAdd={addTodo} />

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button className="dismiss" onClick={() => setError('')} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}

      <div className="card toolbar">
        <input
          type="search"
          className="search"
          placeholder="Search todos…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search todos"
        />
        <label className="sort">
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="card list-card">
        {loading ? (
          <div className="skeleton-list" aria-busy="true" aria-label="Loading todos">
            {['70%', '50%', '62%'].map((w, i) => (
              <div className="skeleton-row" key={i}>
                <span className="sk sk-circle" />
                <span className="sk-lines">
                  <i className="sk" style={{ width: w }} />
                  <i className="sk short" />
                </span>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="empty-state">
            <p className="empty-title">Couldn’t load your todos</p>
            <p className="empty-text">{loadError}</p>
            <button className="btn-add retry" onClick={retry}>
              Try again
            </button>
          </div>
        ) : (
          <>
            <ul className="todo-list">
              {visible.map((todo, i) => (
                <TodoItem
                  key={todo._id}
                  todo={todo}
                  onUpdate={updateTodo}
                  onDelete={deleteTodo}
                  onMove={canDrag ? moveByStep : undefined}
                  isFirst={i === 0}
                  isLast={i === visible.length - 1}
                  isNew={todo._id === justAdded}
                  dragHandlers={dragHandlers(todo._id)}
                  dragState={dragState(todo._id)}
                />
              ))}
            </ul>
            {visible.length === 0 && (
              <EmptyState
                query={search.trim()}
                kind={
                  todos.length === 0
                    ? 'none'
                    : query
                      ? 'search'
                      : filter === 'active'
                        ? 'active'
                        : filter === 'completed'
                          ? 'completed'
                          : 'none'
                }
              />
            )}
            <footer className="list-footer">
              <span>
                {activeCount} item{activeCount !== 1 && 's'} left
              </span>
              {filters('filters-desktop')}
              <button className="clear" onClick={clearCompleted} disabled={!hasCompleted}>
                Clear Completed
              </button>
            </footer>
          </>
        )}
      </section>

      {!loading && !loadError && filters('card filters-mobile')}

      <p className="hint">
        {canDrag ? 'Drag and drop or use the arrows to reorder' : 'Choose “My order” to reorder todos'}
      </p>
      {toast && <Toast key={toast.id} message={toast.message} onUndo={undoDelete} duration={UNDO_MS} />}
    </>
  );
}

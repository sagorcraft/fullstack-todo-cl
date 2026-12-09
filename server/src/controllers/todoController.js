import mongoose from 'mongoose';
import Todo from '../models/Todo.js';

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

const EDITABLE = ['title', 'completed', 'priority', 'dueDate'];

// Only copy fields the client is allowed to set; '' dueDate clears it
const pickFields = (body) => {
  const out = {};
  for (const key of EDITABLE) {
    if (body[key] !== undefined) out[key] = body[key];
  }
  if (out.dueDate === '') out.dueDate = null;
  return out;
};

// GET /api/todos
export const getTodos = async (req, res, next) => {
  try {
    const todos = await Todo.find({ user: req.user._id }).sort({ order: 1, createdAt: -1 });
    res.json(todos);
  } catch (err) {
    next(err);
  }
};

// POST /api/todos
export const createTodo = async (req, res, next) => {
  try {
    // New todos go to the top of the manual order
    // (todos created before 'order' existed have no value and count as 0)
    const first = await Todo.findOne({ user: req.user._id, order: { $type: 'number' } })
      .sort({ order: 1 })
      .select('order');
    const order = Math.min(first?.order ?? 0, 0) - 1;
    const todo = await Todo.create({ ...pickFields(req.body), user: req.user._id, order });
    res.status(201).json(todo);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/todos/:id
export const updateTodo = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const updates = pickFields(req.body);

    const todo = await Todo.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, updates, {
      new: true,
      runValidators: true,
    });
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/todos/:id
export const deleteTodo = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const todo = await Todo.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    res.json({ message: 'Todo deleted', id: todo._id });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/todos/completed
export const clearCompleted = async (req, res, next) => {
  try {
    const result = await Todo.deleteMany({ user: req.user._id, completed: true });
    res.json({ deleted: result.deletedCount });
  } catch (err) {
    next(err);
  }
};

// PUT /api/todos/reorder  { ids: [id, id, ...] } in the new order
export const reorderTodos = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0 || !ids.every(validId)) {
      return res.status(400).json({ message: 'ids must be a non-empty array of todo ids' });
    }
    // Filtering by user means ids belonging to someone else are simply ignored
    await Todo.bulkWrite(
      ids.map((id, index) => ({
        updateOne: { filter: { _id: id, user: req.user._id }, update: { order: index } },
      }))
    );
    res.json({ message: 'Reordered' });
  } catch (err) {
    next(err);
  }
};

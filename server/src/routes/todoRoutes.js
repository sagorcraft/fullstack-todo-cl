import { Router } from 'express';
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  clearCompleted,
  reorderTodos,
} from '../controllers/todoController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.route('/').get(getTodos).post(createTodo);
router.delete('/completed', clearCompleted);
router.put('/reorder', reorderTodos);
router.route('/:id').patch(updateTodo).delete(deleteTodo);

export default router;

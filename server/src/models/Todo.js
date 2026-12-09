import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    completed: { type: Boolean, default: false },
    priority: {
      type: String,
      enum: { values: ['low', 'medium', 'high'], message: 'Priority must be low, medium or high' },
      default: 'medium',
    },
    // Stored as a calendar date (UTC midnight); null = no due date
    dueDate: { type: Date, default: null },
    // Manual (drag-and-drop) position; lower comes first
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Todo', todoSchema);

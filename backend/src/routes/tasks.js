import { Router } from 'express';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /tasks → fetch all tasks for user
router.get('/', requireAuth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
});

// POST /tasks → add a task for user
router.post('/', requireAuth, async (req, res) => {
  try {
    const { text, completed } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ message: 'Text is required' });
    }
    const task = await Task.create({ text, completed, user: req.userId });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create task' });
  }
});

// PUT /tasks/:id → update a task (edit text or toggle complete)
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { text, completed } = req.body;
    const update = {};
    if (typeof text !== 'undefined') update.text = text;
    if (typeof completed !== 'undefined') update.completed = completed;

    const task = await Task.findOneAndUpdate({ _id: id, user: req.userId }, update, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update task' });
  }
});

// DELETE /tasks/:id → delete a task
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findOneAndDelete({ _id: id, user: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete task' });
  }
});

export default router;



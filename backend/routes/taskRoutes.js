import express from 'express';
import Task from '../models/Task.js';
import { calculatePriority, rankTasks, validateTask } from '../controllers/taskController.js';

export function taskRoutes(store = Task) {
  const router = express.Router();
  router.post('/', async (req, res, next) => {
    try {
      const task = validateTask(req.body ?? {});
      const saved = await store.create({ ...task, priority: calculatePriority(task) });
      res.status(201).json(saved);
    } catch (err) {
      if (err instanceof RangeError) return res.status(400).json({ message: err.message });
      next(err);
    }
  });
  router.get('/', async (_req, res, next) => {
    try {
      res.json(rankTasks(await store.find().lean()));
    } catch (err) { next(err); }
  });
  return router;
}

export default taskRoutes();

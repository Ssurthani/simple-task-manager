import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { taskRoutes } from './routes/taskRoutes.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const demo = process.argv.includes('--demo');
const rows = [];
const memory = {
  async create(row) {
    const saved = { ...row, _id: String(rows.length + 1) };
    rows.push(saved);
    return saved;
  },
  find() { return { lean: async () => rows }; }
};
if (!demo) {
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI or run node server.js --demo');
  await mongoose.connect(process.env.MONGO_URI);
}

app.use('/tasks', taskRoutes(demo ? memory : undefined));
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
  res.status(500).json({ message: 'Could not complete the task request.' });
});
const port = Number(process.env.PORT || 5000);
app.listen(port, demo ? '127.0.0.1' : undefined, () =>
  console.log('Task API on port', port, demo ? '(temporary demo data)' : '(MongoDB)'));

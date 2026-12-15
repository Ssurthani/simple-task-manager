const weights = { low: 1, medium: 2, high: 3 };
const day = 86400000;

export function validateTask({ title, importance, deadline } = {}) {
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 160)
    throw new RangeError('Enter a title of up to 160 characters.');
  if (typeof importance !== 'string' || !Object.hasOwn(weights, importance))
    throw new RangeError('Choose low, medium or high importance.');
  const due = deadline || null;
  if (due !== null && (typeof due !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(due) ||
      !Number.isFinite(Date.parse(due)) || new Date(due).toISOString().slice(0, 10) !== due))
    throw new RangeError('Use a valid date in YYYY-MM-DD format.');
  return { title: title.trim(), importance, deadline: due };
}

export function calculatePriority(task, now = new Date()) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const days = task.deadline ? Math.floor((Date.parse(task.deadline) - today) / day) : Infinity;
  const urgency = Number.isFinite(days) ? Math.max(0, 7 - Math.max(0, days)) : 0;
  return (weights[task.importance] || 1) * 2 + urgency;
}

export function rankTasks(records, now = new Date()) {
  return records.map(task => ({ ...task, priority: calculatePriority(task, now) }))
    .sort((a, b) => b.priority - a.priority ||
      (a.deadline ? Date.parse(a.deadline) : Infinity) - (b.deadline ? Date.parse(b.deadline) : Infinity) ||
      String(a.title).localeCompare(String(b.title)));
}

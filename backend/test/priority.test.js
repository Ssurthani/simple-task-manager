import test from 'node:test';
import assert from 'node:assert/strict';
import { rankTasks, calculatePriority, validateTask } from '../controllers/taskController.js';

const now = new Date('2026-05-30T23:15:00Z');
const sample = { title:'File report', importance:'medium', deadline:'2026-06-01' };

test('scores change at UTC midnight across a month boundary', () => {
  assert.equal(calculatePriority(sample, now), 9);
  assert.equal(calculatePriority(sample, new Date('2026-05-31T00:00:00Z')), 10);
});
test('today and overdue are capped, missing and distant dates add nothing', () => {
  for (const [deadline, score] of [['2026-05-30',11], ['2026-05-01',11], [null,4], ['2026-07-01',4]])
    assert.equal(calculatePriority({ ...sample, deadline }, now), score);
});
test('ranking ignores stale storage scores and breaks ties by due date', () => {
  const rows = [{ ...sample, priority: 99 },
    { ...sample, title: 'Overdue', deadline: '2026-05-20' },
    { ...sample, title: 'Due today', deadline: '2026-05-30' }];
  assert.deepEqual(rankTasks(rows, now).map(t => t.title), ['Overdue', 'Due today', 'File report']);
  assert.equal(rows[0].priority, 99);
});
test('validates dates, importance and title, strips client score', () => {
  for (const invalid of [{deadline:'2026-02-30'}, {title:' '}, {importance:'urgent'}])
    assert.throws(() => validateTask({ ...sample, ...invalid }), RangeError);
  assert.deepEqual(validateTask({ ...sample, priority: 1000 }), sample);
});

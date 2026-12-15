import { useEffect, useState } from 'react';
import API from './api';

const initial = { title: '', importance: 'medium', deadline: '' };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError('');
    try { setTasks((await API.get('/tasks')).data); }
    catch { setError('Could not load your list. Check the API connection and refresh.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function create(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await API.post('/tasks', form);
      setForm(initial);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || 'Could not confirm the save. Refresh before trying again.');
    } finally { setBusy(false); }
  }

  const field = name => ({
    value: form[name], onChange: event => setForm({ ...form, [name]: event.target.value })
  });
  return <main>
    <header><div className="mark" aria-hidden="true">✓</div> Simple Task Manager</header>
    <h1>What needs attention?</h1>
    <p>Tasks move up the list as their deadlines approach.</p>
    <form onSubmit={create}>
      <label>Task<input {...field('title')} required maxLength={160} placeholder="Prepare monthly forecast" /></label>
      <label>Importance<select {...field('importance')}>
        <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
      </select></label>
      <label>Deadline<input type="date" {...field('deadline')} /></label>
      <button disabled={loading || busy || !form.title.trim()}>{busy ? 'Saving…' : 'Add task'}</button>
    </form>
    <section>
      <div className="toolbar"><h2>Priority queue <small>{tasks.length}</small></h2>
        <button className="refresh" onClick={load} disabled={loading || busy}>Refresh</button></div>
      {error && <p role="alert">{error}</p>}
      {loading ? <p role="status">Loading tasks…</p> :
        !error && !tasks.length && <p className="empty">Add your first task to see its priority.</p>}
      <ol>{tasks.map(task => <li key={task._id}>
        <strong>{task.title}</strong><span className={task.importance}>{task.importance}</span>
        <time>{task.deadline?.slice(0, 10) || 'No deadline'}</time>
        <b aria-label={'Priority score ' + task.priority}>{task.priority} pts</b>
      </li>)}</ol>
      <details><summary>How is priority calculated?</summary>
        Low, medium and high importance start at 2, 4 and 6 points. A deadline within seven days adds one point per day closer, up to seven. Dates use UTC. Refresh to recalculate.
      </details>
    </section>
  </main>;
}

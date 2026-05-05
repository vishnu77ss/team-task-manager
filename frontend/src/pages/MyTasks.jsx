import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks?mine=true');
      setTasks(data);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (task, status) => {
    try {
      await api.put(`/tasks/${task._id}`, { status });
      toast.success('Updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const isOverdue = (t) =>
    t.dueDate && t.status !== 'Done' && new Date(t.dueDate) < new Date();

  const filtered = tasks.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'overdue') return isOverdue(t);
    return t.status === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-1">My Tasks</h1>
      <p className="text-slate-500 text-sm mb-6">Tasks assigned to you across all projects</p>

      <div className="flex gap-2 mb-4 flex-wrap">
        {['all', 'Todo', 'In Progress', 'Done', 'overdue'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              filter === f
                ? 'bg-brand-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">
          No tasks {filter !== 'all' && `in this filter`}.
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task) => {
            const overdue = isOverdue(task);
            return (
              <div
                key={task._id}
                className={`card p-4 flex flex-wrap items-center gap-3 ${
                  overdue ? 'border-red-300' : ''
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-slate-900">{task.title}</h3>
                    {overdue && (
                      <span className="text-xs px-1.5 py-0.5 bg-red-100 text-red-700 rounded font-medium">
                        Overdue
                      </span>
                    )}
                  </div>
                  <Link
                    to={`/projects/${task.project?._id}`}
                    className="text-xs text-brand-600 hover:underline"
                  >
                    {task.project?.name}
                  </Link>
                  {task.dueDate && (
                    <span className="text-xs text-slate-500 ml-2">
                      Due {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <select
                  value={task.status}
                  onChange={(e) => handleStatus(task, e.target.value)}
                  className="text-sm border border-slate-200 rounded-lg px-2 py-1.5"
                >
                  <option>Todo</option>
                  <option>In Progress</option>
                  <option>Done</option>
                </select>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyTasks;

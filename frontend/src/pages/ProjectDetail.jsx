import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const COLUMNS = [
  { key: 'Todo', label: 'To Do', color: 'bg-slate-100 text-slate-700' },
  { key: 'In Progress', label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
  { key: 'Done', label: 'Done', color: 'bg-green-100 text-green-700' },
];

const PRIORITY_COLORS = {
  Low: 'bg-slate-100 text-slate-600',
  Medium: 'bg-amber-100 text-amber-700',
  High: 'bg-red-100 text-red-700',
};

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    status: 'Todo',
    priority: 'Medium',
    dueDate: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [projRes, tasksRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tasks?project=${id}`),
      ]);
      setProject(projRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const isOwner = project && project.owner._id === user._id;
  const canManage = user.role === 'Admin' || isOwner;

  const openCreateModal = () => {
    setEditingTask(null);
    setTaskForm({
      title: '',
      description: '',
      assignedTo: '',
      status: 'Todo',
      priority: 'Medium',
      dueDate: '',
    });
    setShowTaskModal(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      assignedTo: task.assignedTo?._id || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
    });
    setShowTaskModal(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...taskForm,
        project: id,
        assignedTo: taskForm.assignedTo || null,
        dueDate: taskForm.dueDate || null,
      };
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, payload);
        toast.success('Task updated');
      } else {
        await api.post('/tasks', payload);
        toast.success('Task created');
      }
      setShowTaskModal(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      await api.put(`/tasks/${task._id}`, { status: newStatus });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success('Deleted');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!project) return null;

  const isTaskOverdue = (task) =>
    task.dueDate && task.status !== 'Done' && new Date(task.dueDate) < new Date();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/projects" className="text-sm text-brand-600 hover:underline mb-3 inline-block">
        ← Back to projects
      </Link>

      <div className="flex flex-wrap gap-3 items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
            <span
              className={`text-xs px-2 py-1 rounded-full font-medium ${
                project.status === 'Active'
                  ? 'bg-green-100 text-green-700'
                  : project.status === 'Completed'
                  ? 'bg-slate-100 text-slate-700'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              {project.status}
            </span>
          </div>
          {project.description && (
            <p className="text-slate-600 mt-1">{project.description}</p>
          )}
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs text-slate-500">Owner: {project.owner.name}</span>
            <span className="text-slate-300">•</span>
            <span className="text-xs text-slate-500">
              {project.members.length} member{project.members.length !== 1 && 's'}
            </span>
          </div>
        </div>
        {canManage && (
          <button onClick={openCreateModal} className="btn-primary">+ New Task</button>
        )}
      </div>

      {/* Members chips */}
      <div className="card p-4 mb-6">
        <h3 className="text-sm font-medium text-slate-700 mb-3">Team Members</h3>
        <div className="flex flex-wrap gap-2">
          {project.members.map((m) => (
            <div key={m._id} className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full">
              <div className="w-6 h-6 bg-brand-100 text-brand-700 rounded-full flex items-center justify-center text-xs font-semibold">
                {m.name?.[0]?.toUpperCase()}
              </div>
              <span className="text-sm">{m.name}</span>
              <span className="text-xs text-slate-500">({m.role})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Kanban board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className="bg-slate-50 rounded-xl p-3">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-900">{col.label}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${col.color}`}>
                    {colTasks.length}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                {colTasks.length === 0 && (
                  <div className="text-center py-8 text-sm text-slate-400">No tasks</div>
                )}
                {colTasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  const isAssignee = task.assignedTo?._id === user._id;
                  const canEdit = canManage || isAssignee;
                  return (
                    <div
                      key={task._id}
                      className={`bg-white rounded-lg p-3 border shadow-sm ${
                        overdue ? 'border-red-300' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="font-medium text-slate-900 text-sm">{task.title}</h4>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${PRIORITY_COLORS[task.priority]}`}>
                          {task.priority}
                        </span>
                      </div>
                      {task.description && (
                        <p className="text-xs text-slate-600 mt-1 line-clamp-2">{task.description}</p>
                      )}
                      <div className="flex items-center justify-between mt-2 text-xs">
                        {task.assignedTo ? (
                          <div className="flex items-center gap-1 text-slate-600">
                            <div className="w-5 h-5 bg-brand-100 text-brand-700 rounded-full flex items-center justify-center font-semibold text-[10px]">
                              {task.assignedTo.name?.[0]?.toUpperCase()}
                            </div>
                            <span>{task.assignedTo.name}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">Unassigned</span>
                        )}
                        {task.dueDate && (
                          <span className={overdue ? 'text-red-600 font-medium' : 'text-slate-500'}>
                            {overdue && '⚠ '}
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {canEdit && (
                        <div className="mt-3 pt-2 border-t border-slate-100 flex gap-1">
                          <select
                            value={task.status}
                            onChange={(e) => handleStatusChange(task, e.target.value)}
                            className="text-xs border border-slate-200 rounded px-2 py-1 flex-1"
                          >
                            {COLUMNS.map((c) => <option key={c.key}>{c.key}</option>)}
                          </select>
                          {canManage && (
                            <>
                              <button
                                onClick={() => openEditModal(task)}
                                className="text-xs px-2 py-1 rounded hover:bg-slate-100"
                                title="Edit"
                              >
                                ✏
                              </button>
                              <button
                                onClick={() => handleDeleteTask(task._id)}
                                className="text-xs px-2 py-1 rounded hover:bg-red-50 text-red-600"
                                title="Delete"
                              >
                                🗑
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSaveTask} className="card p-6 w-full max-w-lg max-h-[90vh] overflow-auto">
            <h2 className="text-xl font-semibold mb-4">
              {editingTask ? 'Edit Task' : 'New Task'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input
                  required
                  className="input"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  rows={3}
                  className="input"
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Status</label>
                  <select
                    className="input"
                    value={taskForm.status}
                    onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                  >
                    {COLUMNS.map((c) => <option key={c.key}>{c.key}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Priority</label>
                  <select
                    className="input"
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Assigned To</label>
                <select
                  className="input"
                  value={taskForm.assignedTo}
                  onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {project.members.map((m) => (
                    <option key={m._id} value={m._id}>{m.name} ({m.role})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Due Date</label>
                <input
                  type="date"
                  className="input"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button type="button" onClick={() => setShowTaskModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" className="btn-primary flex-1">
                {editingTask ? 'Save' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;

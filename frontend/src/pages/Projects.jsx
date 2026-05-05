import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    members: [],
    status: 'Active',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [projRes, usersRes] = await Promise.all([
        api.get('/projects'),
        user.role === 'Admin' ? api.get('/auth/users') : Promise.resolve({ data: [] }),
      ]);
      setProjects(projRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', form);
      toast.success('Project created');
      setShowModal(false);
      setForm({ name: '', description: '', members: [], status: 'Active' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success('Deleted');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const toggleMember = (userId) => {
    setForm((f) => ({
      ...f,
      members: f.members.includes(userId)
        ? f.members.filter((id) => id !== userId)
        : [...f.members, userId],
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-slate-500 text-sm mt-1">{projects.length} project{projects.length !== 1 && 's'}</p>
        </div>
        {user.role === 'Admin' && (
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + New Project
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-slate-500">No projects yet.</p>
          {user.role === 'Admin' && (
            <button onClick={() => setShowModal(true)} className="btn-primary mt-4">
              Create your first project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div key={project._id} className="card p-5 flex flex-col hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-slate-900 text-lg">{project.name}</h3>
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
              <p className="text-sm text-slate-600 mb-4 line-clamp-2 flex-1">
                {project.description || 'No description'}
              </p>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex -space-x-2">
                  {project.members?.slice(0, 4).map((m) => (
                    <div
                      key={m._id}
                      className="w-7 h-7 bg-brand-100 text-brand-700 rounded-full border-2 border-white flex items-center justify-center text-xs font-semibold"
                      title={m.name}
                    >
                      {m.name?.[0]?.toUpperCase()}
                    </div>
                  ))}
                </div>
                <span className="text-xs text-slate-500">
                  {project.members?.length || 0} member{project.members?.length !== 1 && 's'}
                </span>
              </div>
              <div className="flex gap-2">
                <Link to={`/projects/${project._id}`} className="btn-primary !py-1.5 text-sm flex-1 justify-center">
                  Open
                </Link>
                {user.role === 'Admin' && (
                  <button
                    onClick={() => handleDelete(project._id)}
                    className="btn-secondary !py-1.5 !px-3 text-sm text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    🗑
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreate} className="card p-6 w-full max-w-lg max-h-[90vh] overflow-auto">
            <h2 className="text-xl font-semibold mb-4">New Project</h2>
            <div className="space-y-4">
              <div>
                <label className="label">Project Name *</label>
                <input
                  required
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  rows={3}
                  className="input"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Status</label>
                <select
                  className="input"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option>Active</option>
                  <option>On Hold</option>
                  <option>Completed</option>
                </select>
              </div>
              <div>
                <label className="label">Team Members</label>
                <div className="border border-slate-200 rounded-lg p-2 max-h-40 overflow-y-auto">
                  {users.filter((u) => u._id !== user._id).map((u) => (
                    <label key={u._id} className="flex items-center gap-2 py-1.5 px-2 rounded hover:bg-slate-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.members.includes(u._id)}
                        onChange={() => toggleMember(u._id)}
                      />
                      <span className="text-sm">{u.name}</span>
                      <span className="text-xs text-slate-500">({u.role})</span>
                    </label>
                  ))}
                  {users.filter((u) => u._id !== user._id).length === 0 && (
                    <p className="text-sm text-slate-500 p-2">No other users yet.</p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" className="btn-primary flex-1">
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Projects;

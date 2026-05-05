const Task = require('../models/Task');
const Project = require('../models/Project');
const { validationResult } = require('express-validator');

// helper: confirm user is part of project (or admin)
const userHasProjectAccess = (project, user) => {
  if (user.role === 'Admin') return true;
  if (project.owner.toString() === user._id.toString()) return true;
  return project.members.some((m) => m.toString() === user._id.toString());
};

// @desc    Create task (Admin or project owner)
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { title, description, project, assignedTo, status, priority, dueDate } = req.body;

    const projectDoc = await Project.findById(project);
    if (!projectDoc) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only Admin or project owner can create
    const isOwner = projectDoc.owner.toString() === req.user._id.toString();
    if (req.user.role !== 'Admin' && !isOwner) {
      return res.status(403).json({ message: 'Only admin or project owner can create tasks' });
    }

    // If assigning, ensure assignee is a project member
    if (assignedTo) {
      const isProjectMember = projectDoc.members.some(
        (m) => m.toString() === assignedTo.toString()
      );
      if (!isProjectMember) {
        return res.status(400).json({ message: 'Assignee must be a project member' });
      }
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      status,
      priority,
      dueDate: dueDate || null,
    });

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('project', 'name');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tasks (filtered by project or assignee)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const { project, assignedTo, status, mine } = req.query;
    const filter = {};

    if (project) filter.project = project;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (status) filter.status = status;
    if (mine === 'true') filter.assignedTo = req.user._id;

    // Members only see tasks for projects they belong to
    if (req.user.role !== 'Admin') {
      const accessibleProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');
      filter.project = filter.project || { $in: accessibleProjects.map((p) => p._id) };
    }

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('project', 'name')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('project');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (!userHasProjectAccess(task.project, req.user)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (!userHasProjectAccess(task.project, req.user)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { title, description, assignedTo, status, priority, dueDate } = req.body;
    const isAdminOrOwner =
      req.user.role === 'Admin' ||
      task.project.owner.toString() === req.user._id.toString();
    const isAssignee =
      task.assignedTo && task.assignedTo.toString() === req.user._id.toString();

    // Members who are not admins/owners can ONLY update status (their own tasks)
    if (!isAdminOrOwner) {
      if (!isAssignee) {
        return res.status(403).json({ message: 'You can only update tasks assigned to you' });
      }
      // Member can only change status
      if (status !== undefined) task.status = status;
    } else {
      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (assignedTo !== undefined) {
        if (assignedTo) {
          const isMember = task.project.members.some(
            (m) => m.toString() === assignedTo.toString()
          );
          if (!isMember) {
            return res.status(400).json({ message: 'Assignee must be a project member' });
          }
        }
        task.assignedTo = assignedTo || null;
      }
      if (status !== undefined) task.status = status;
      if (priority !== undefined) task.priority = priority;
      if (dueDate !== undefined) task.dueDate = dueDate || null;
    }

    const updated = await task.save();
    const populated = await Task.findById(updated._id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('project', 'name');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task (Admin or project owner)
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const isOwner = task.project.owner.toString() === req.user._id.toString();
    if (req.user.role !== 'Admin' && !isOwner) {
      return res.status(403).json({ message: 'Only admin or project owner can delete' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Dashboard stats for current user
// @route   GET /api/tasks/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    let projectFilter = {};
    if (req.user.role !== 'Admin') {
      const accessibleProjects = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).select('_id');
      projectFilter = { project: { $in: accessibleProjects.map((p) => p._id) } };
    }

    const allTasks = await Task.find(projectFilter);
    const now = new Date();

    const stats = {
      total: allTasks.length,
      todo: allTasks.filter((t) => t.status === 'Todo').length,
      inProgress: allTasks.filter((t) => t.status === 'In Progress').length,
      done: allTasks.filter((t) => t.status === 'Done').length,
      overdue: allTasks.filter(
        (t) => t.dueDate && t.status !== 'Done' && new Date(t.dueDate) < now
      ).length,
      assignedToMe: allTasks.filter(
        (t) => t.assignedTo && t.assignedTo.toString() === req.user._id.toString()
      ).length,
    };

    res.json(stats);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getDashboardStats,
};

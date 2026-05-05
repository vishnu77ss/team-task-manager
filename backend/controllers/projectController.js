const Project = require('../models/Project');
const Task = require('../models/Task');
const { validationResult } = require('express-validator');

// @desc    Create project (Admin only)
// @route   POST /api/projects
// @access  Private/Admin
const createProject = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { name, description, members = [], status } = req.body;

    const project = await Project.create({
      name,
      description,
      owner: req.user._id,
      members: [...new Set([req.user._id.toString(), ...members])],
      status,
    });

    const populated = await Project.findById(project._id)
      .populate('owner', 'name email')
      .populate('members', 'name email role');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all projects user has access to
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res, next) => {
  try {
    let query = {};

    // Admin can see all; Members see only ones they belong to
    if (req.user.role !== 'Admin') {
      query = {
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      };
    }

    const projects = await Project.find(query)
      .populate('owner', 'name email')
      .populate('members', 'name email role')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members', 'name email role');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Access check: Admin OR owner OR member
    const isMember = project.members.some(
      (m) => m._id.toString() === req.user._id.toString()
    );
    const isOwner = project.owner._id.toString() === req.user._id.toString();

    if (req.user.role !== 'Admin' && !isMember && !isOwner) {
      return res.status(403).json({ message: 'Access denied to this project' });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
};

// @desc    Update project (Admin or owner)
// @route   PUT /api/projects/:id
// @access  Private/Admin
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const isOwner = project.owner.toString() === req.user._id.toString();
    if (req.user.role !== 'Admin' && !isOwner) {
      return res.status(403).json({ message: 'Only admin or owner can update' });
    }

    const { name, description, members, status } = req.body;
    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;
    if (status !== undefined) project.status = status;
    if (members !== undefined) {
      project.members = [
        ...new Set([project.owner.toString(), ...members]),
      ];
    }

    const updated = await project.save();
    const populated = await Project.findById(updated._id)
      .populate('owner', 'name email')
      .populate('members', 'name email role');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project (Admin only)
// @route   DELETE /api/projects/:id
// @access  Private/Admin
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Cascade delete: remove all tasks under this project
    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    res.json({ message: 'Project and related tasks deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
};

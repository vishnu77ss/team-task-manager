const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router
  .route('/')
  .get(protect, getProjects)
  .post(
    protect,
    adminOnly,
    [
      body('name').trim().notEmpty().withMessage('Project name required'),
    ],
    createProject
  );

router
  .route('/:id')
  .get(protect, getProjectById)
  .put(protect, updateProject)
  .delete(protect, adminOnly, deleteProject);

module.exports = router;

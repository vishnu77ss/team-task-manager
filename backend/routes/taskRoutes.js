const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getDashboardStats,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

router.get('/dashboard/stats', protect, getDashboardStats);

router
  .route('/')
  .get(protect, getTasks)
  .post(
    protect,
    [
      body('title').trim().notEmpty().withMessage('Task title required'),
      body('project').notEmpty().withMessage('Project ID required'),
    ],
    createTask
  );

router
  .route('/:id')
  .get(protect, getTaskById)
  .put(protect, updateTask)
  .delete(protect, deleteTask);

module.exports = router;

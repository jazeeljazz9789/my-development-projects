const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategoryById);

// Admin only routes
router.post('/', requireAuth, requireRole('admin'), categoryController.createCategory);
router.put('/:id', requireAuth, requireRole('admin'), categoryController.updateCategory);
router.delete('/:id', requireAuth, requireRole('admin'), categoryController.deleteCategory);

module.exports = router;

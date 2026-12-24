const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

router.use(requireAuth);
router.use(requireRole('admin'));

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.getUsers);
router.get('/users/:id', adminController.getUserById);

router.get('/support', adminController.getSupportTickets);
router.get('/support/:id', adminController.getSupportTicketById);
router.put('/support/:id/status', adminController.updateSupportTicketStatus);

module.exports = router;

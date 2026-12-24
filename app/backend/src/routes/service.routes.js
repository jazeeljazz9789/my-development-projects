const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/service.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

router.get('/:id', serviceController.getServiceById);
router.put('/:id', requireAuth, requireRole('entrepreneur'), serviceController.updateService);
router.delete('/:id', requireAuth, requireRole('entrepreneur'), serviceController.deleteService);

module.exports = router;

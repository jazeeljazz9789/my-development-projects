const express = require('express');
const router = express.Router();
const supportController = require('../controllers/support.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.use(requireAuth);

router.post('/', supportController.createSupportTicket);

module.exports = router;

const express = require('express');
const router = express.Router();
const providerController = require('../controllers/provider.controller');

const { requireAuth, optionalAuth } = require('../middleware/auth.middleware');

router.get('/', optionalAuth, providerController.getProviders);
router.get('/saved', requireAuth, providerController.getSavedProviders);
router.get('/:id', optionalAuth, providerController.getProviderById);
router.post('/:id/save', requireAuth, providerController.saveProvider);
router.delete('/:id/save', requireAuth, providerController.removeSavedProvider);
router.put('/:id', requireAuth, providerController.updateProvider);

const serviceController = require('../controllers/service.controller');
const { requireRole } = require('../middleware/auth.middleware');

router.get('/:providerId/services', serviceController.getServicesByProvider);
router.post('/:providerId/services', requireAuth, requireRole('entrepreneur'), serviceController.createService);

module.exports = router;

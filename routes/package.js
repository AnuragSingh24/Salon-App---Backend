const express = require('express');
const router = express.Router();
const packageController = require('../controllers/packageController');

router.post('/', packageController.createPackage);
router.get('/', packageController.getPackages);

// ✅ MOVE THIS UP
router.get('/cat', packageController.getPackagesByCategory);

// ❌ Dynamic routes go LAST
router.get('/:id', packageController.getPackageById);
router.put('/:id', packageController.updatePackage);
router.delete('/:id', packageController.deletePackage);

module.exports = router;

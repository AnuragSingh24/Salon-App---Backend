const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/stylistController');
const { route } = require('./profile');

router.post("/", serviceController.createStylist);
router.get("/", serviceController.getStylists);
module.exports = router;
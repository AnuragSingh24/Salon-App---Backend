const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');

router.post('/', reviewController.createReview);
router.get('/', reviewController.getReviews);
router.post('/:id/like', reviewController.likeReview); // <-- Like endpoint

module.exports = router;
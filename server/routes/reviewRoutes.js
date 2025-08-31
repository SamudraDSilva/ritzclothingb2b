const express = require('express');
const { requireUser, requireAdmin } = require('./middleware/auth.js');
const ReviewService = require('../services/reviewService');

const router = express.Router();

// Create a new review
router.post('/', requireUser, async (req, res) => {
  try {
    console.log(`Creating review for user ${req.user._id}:`, req.body);

    const review = await ReviewService.createReview(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Get product reviews
router.get('/product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 10, sortBy = 'newest' } = req.query;

    console.log(`Fetching reviews for product ${productId} with sort: ${sortBy}`);

    const result = await ReviewService.getProductReviews(
      productId,
      parseInt(page),
      parseInt(limit),
      sortBy
    );

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching product reviews:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get user's reviews
router.get('/user', requireUser, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    console.log(`Fetching reviews for user ${req.user._id}`);

    const result = await ReviewService.getUserReviews(
      req.user._id,
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Mark review as helpful
router.patch('/:reviewId/helpful', requireUser, async (req, res) => {
  try {
    const { reviewId } = req.params;

    console.log(`Marking review ${reviewId} as helpful`);

    const review = await ReviewService.markReviewHelpful(reviewId, req.user._id);

    res.status(200).json({
      success: true,
      message: 'Review marked as helpful',
      data: { review }
    });
  } catch (error) {
    console.error('Error marking review as helpful:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Add reply to review
router.post('/:reviewId/reply', requireUser, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { comment } = req.body;

    console.log(`Adding reply to review ${reviewId}`);

    const review = await ReviewService.addReplyToReview(reviewId, req.user._id, comment);

    res.status(200).json({
      success: true,
      message: 'Reply added successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Error adding reply to review:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// Pin review (admin only)
router.patch('/:reviewId/pin', requireAdmin, async (req, res) => {
  try {
    const { reviewId } = req.params;

    console.log(`Pinning review ${reviewId}`);

    const review = await ReviewService.pinReview(reviewId);

    res.status(200).json({
      success: true,
      message: 'Review pinned successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Error pinning review:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Unpin review (admin only)
router.patch('/:reviewId/unpin', requireAdmin, async (req, res) => {
  try {
    const { reviewId } = req.params;

    console.log(`Unpinning review ${reviewId}`);

    const review = await ReviewService.unpinReview(reviewId);

    res.status(200).json({
      success: true,
      message: 'Review unpinned successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Error unpinning review:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Remove review (admin only)
router.delete('/:reviewId', requireAdmin, async (req, res) => {
  try {
    const { reviewId } = req.params;

    console.log(`Removing review ${reviewId}`);

    const review = await ReviewService.removeReview(reviewId);

    res.status(200).json({
      success: true,
      message: 'Review removed successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Error removing review:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Add admin response to review
router.patch('/:reviewId/admin-response', requireAdmin, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { adminResponse } = req.body;

    console.log(`Adding admin response to review ${reviewId}`);

    const review = await ReviewService.addAdminResponse(reviewId, adminResponse);

    res.status(200).json({
      success: true,
      message: 'Admin response added successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Error adding admin response:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
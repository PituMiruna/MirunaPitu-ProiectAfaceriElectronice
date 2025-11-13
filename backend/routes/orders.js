const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const {
  createOrder,
  getUserOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');

// @route   POST /api/orders
// @desc    Create new order (checkout)
// @access  Private
router.post('/', authenticateToken, createOrder);

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get('/', authenticateToken, getUserOrders);

// @route   GET /api/orders/all
// @desc    Get all orders (Admin)
// @access  Private (Admin)
router.get('/all', authenticateToken, requireAdmin, getAllOrders);

// @route   GET /api/orders/:orderId
// @desc    Get single order
// @access  Private
router.get('/:orderId', authenticateToken, getOrder);

// @route   PUT /api/orders/:orderId/cancel
// @desc    Cancel order
// @access  Private
router.put('/:orderId/cancel', authenticateToken, cancelOrder);

// @route   PUT /api/orders/:orderId/status
// @desc    Update order status (Admin)
// @access  Private (Admin)
router.put('/:orderId/status', authenticateToken, requireAdmin, updateOrderStatus);

module.exports = router;

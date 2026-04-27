const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const {
  getSummary,
  getByCategory,
  getByStatus,
  getRecentMovements
} = require('../controllers/dashboard.controller');

const router = express.Router();

router.get('/summary', authMiddleware, getSummary);
router.get('/by-category', authMiddleware, getByCategory);
router.get('/by-status', authMiddleware, getByStatus);
router.get('/recent-movements', authMiddleware, getRecentMovements);

module.exports = router;
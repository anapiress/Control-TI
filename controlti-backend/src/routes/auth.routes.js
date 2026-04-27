const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const verifyRole = require('../middlewares/role.middleware');
const { register, login } = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', authMiddleware, verifyRole('admin'), register);
router.post('/login', login);

module.exports = router;
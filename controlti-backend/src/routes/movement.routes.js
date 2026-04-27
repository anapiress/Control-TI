const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const verifyRole = require('../middlewares/role.middleware');
const {
  createMovement,
  listMovements,
  listMovementsByEquipment
} = require('../controllers/movement.controller');

const router = express.Router();

router.get('/', authMiddleware, listMovements);
router.get('/equipment/:id', authMiddleware, listMovementsByEquipment);
router.post('/', authMiddleware, verifyRole('admin'), createMovement);

module.exports = router;
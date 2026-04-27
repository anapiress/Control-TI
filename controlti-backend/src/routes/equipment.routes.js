const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const verifyRole = require('../middlewares/role.middleware');

const {
  createEquipment,
  listEquipments,
  getEquipmentById,
  updateEquipment,
  deleteEquipment
} = require('../controllers/equipment.controller');

const router = express.Router();

router.get('/', authMiddleware, listEquipments);
router.get('/:id', authMiddleware, getEquipmentById);

router.post('/', authMiddleware, verifyRole('admin'), createEquipment);
router.put('/:id', authMiddleware, verifyRole('admin'), updateEquipment);
router.delete('/:id', authMiddleware, verifyRole('admin'), deleteEquipment);

module.exports = router;
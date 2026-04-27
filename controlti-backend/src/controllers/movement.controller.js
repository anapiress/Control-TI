const prisma = require('../lib/prisma');

async function createMovement(req, res) {
  try {
    const { equipmentId, type, quantity, notes } = req.body;

    if (!equipmentId || !type || quantity === undefined) {
      return res.status(400).json({
        message: 'equipmentId, type e quantity são obrigatórios'
      });
    }

    const movementQuantity = Number(quantity);

    if (movementQuantity <= 0) {
      return res.status(400).json({
        message: 'A quantidade deve ser maior que zero'
      });
    }

    const equipment = await prisma.equipment.findUnique({
      where: { id: Number(equipmentId) }
    });

    if (!equipment) {
      return res.status(404).json({
        message: 'Equipamento não encontrado'
      });
    }

    let newQuantity = equipment.quantity;
    let newStatus = equipment.status;

    if (type === 'entrada' || type === 'devolucao') {
      newQuantity += movementQuantity;
      newStatus = 'disponivel';
    }

    if (type === 'saida' || type === 'baixa') {
      if (equipment.quantity < movementQuantity) {
        return res.status(400).json({
          message: 'Quantidade insuficiente em estoque'
        });
      }

      newQuantity -= movementQuantity;

      if (type === 'saida') {
        newStatus = newQuantity > 0 ? 'em_uso' : 'em_uso';
      }

      if (type === 'baixa') {
        newStatus = newQuantity === 0 ? 'descartado' : equipment.status;
      }
    }

    if (type === 'manutencao') {
      newStatus = 'manutencao';
    }

    const movement = await prisma.$transaction(async (tx) => {
      const createdMovement = await tx.movement.create({
        data: {
          equipmentId: Number(equipmentId),
          createdBy: req.user.id,
          type,
          quantity: movementQuantity,
          notes: notes || null
        }
      });

      await tx.equipment.update({
        where: { id: Number(equipmentId) },
        data: {
          quantity: newQuantity,
          status: newStatus
        }
      });

      return createdMovement;
    });

    return res.status(201).json({
      message: 'Movimentação registrada com sucesso',
      movement
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro ao registrar movimentação'
    });
  }
}

async function listMovements(req, res) {
  try {
    const movements = await prisma.movement.findMany({
      include: {
        equipment: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.json(movements);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro ao listar movimentações'
    });
  }
}

async function listMovementsByEquipment(req, res) {
  try {
    const { id } = req.params;

    const equipment = await prisma.equipment.findUnique({
      where: { id: Number(id) }
    });

    if (!equipment) {
      return res.status(404).json({
        message: 'Equipamento não encontrado'
      });
    }

    const movements = await prisma.movement.findMany({
      where: {
        equipmentId: Number(id)
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.json(movements);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro ao listar movimentações do equipamento'
    });
  }
}

module.exports = {
  createMovement,
  listMovements,
  listMovementsByEquipment
};
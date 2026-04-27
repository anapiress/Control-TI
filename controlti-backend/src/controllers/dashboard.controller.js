const prisma = require('../lib/prisma');

async function getSummary(req, res) {
  try {
    const totalEquipments = await prisma.equipment.count();

    const totalAvailable = await prisma.equipment.aggregate({
      _sum: {
        quantity: true
      },
      where: {
        status: 'disponivel'
      }
    });

    const totalInUse = await prisma.equipment.count({
      where: {
        status: 'em_uso'
      }
    });

    const totalMaintenance = await prisma.equipment.count({
      where: {
        status: 'manutencao'
      }
    });

    const totalDiscarded = await prisma.equipment.count({
      where: {
        status: 'descartado'
      }
    });

    return res.json({
      totalEquipments,
      totalItemsAvailable: totalAvailable._sum.quantity || 0,
      totalInUse,
      totalMaintenance,
      totalDiscarded
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro ao buscar resumo do dashboard'
    });
  }
}

async function getByCategory(req, res) {
  try {
    const equipments = await prisma.equipment.groupBy({
      by: ['category'],
      _sum: {
        quantity: true
      },
      orderBy: {
        category: 'asc'
      }
    });

    return res.json(equipments);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro ao buscar dados por categoria'
    });
  }
}

async function getByStatus(req, res) {
  try {
    const equipments = await prisma.equipment.groupBy({
      by: ['status'],
      _count: {
        id: true
      },
      orderBy: {
        status: 'asc'
      }
    });

    return res.json(equipments);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro ao buscar dados por status'
    });
  }
}

async function getRecentMovements(req, res) {
  try {
    const movements = await prisma.movement.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        equipment: {
          select: {
            id: true,
            name: true,
            category: true,
            brand: true,
            model: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return res.json(movements);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Erro ao buscar movimentações recentes'
    });
  }
}

module.exports = {
  getSummary,
  getByCategory,
  getByStatus,
  getRecentMovements
};